import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "@/db";
import { purchases, platformAudit, trackers, users } from "@/db/schema";
import { ownLawyer } from "./lawyer-service";
import { HttpError } from "./http";
import { isCashfreeSandboxConfigured } from "./chamber-pilot";

export function verifySignature(
  body: string,
  timestamp: string,
  signature: string,
  secret: string,
) {
  if (!/^\d{10,13}$/.test(timestamp) || !secret) return false;
  const expected = createHmac("sha256", secret)
    .update(timestamp + body)
    .digest("base64");
  const received = Buffer.from(signature);
  return (
    received.length === Buffer.byteLength(expected) &&
    timingSafeEqual(received, Buffer.from(expected))
  );
}
export async function gateway(path: string, method = "GET", body?: object, key?: string) {
  const id = process.env.CASHFREE_SANDBOX_APP_ID,
    secret = process.env.CASHFREE_SANDBOX_SECRET;
  if (!id || !secret) throw new HttpError(503, "Cashfree sandbox credentials are required.");
  const r = await fetch("https://sandbox.cashfree.com/pg" + path, {
    method,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
    headers: {
      "x-client-id": id,
      "x-client-secret": secret,
      "x-api-version": "2025-01-01",
      "Content-Type": "application/json",
      ...(key ? { "x-idempotency-key": key } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!r.ok)
    throw new HttpError(
      502,
      "Cashfree sandbox could not confirm this operation. Retry from purchase history.",
    );
  return r.json();
}
const common = { id: z.uuid(), phone: z.string().regex(/^[6-9]\d{9}$/) };
const purchaseInput = z.discriminatedUnion("product", [
  z.strictObject({ ...common, product: z.literal("CHAMBER_PRO") }),
  z.strictObject({
    ...common,
    product: z.literal("DOCUMENT_PACK"),
    trackerId: z.uuid(),
    documentKind: z.enum(["RTI", "ESCALATION"]),
    draft: z.string().trim().min(1).max(30000),
    language: z.enum(["EN", "BN", "BILINGUAL"]),
  }),
]);
export async function ownedPurchase(owner: string, id: string) {
  const [row] = await db()
    .select()
    .from(purchases)
    .where(and(eq(purchases.owner, owner), eq(purchases.id, z.uuid().parse(id))));
  if (!row) throw new HttpError(404, "Purchase not found.");
  return row;
}
export async function checkout(owner: string, input: unknown) {
  const v = purchaseInput.parse(input);
  if (!isCashfreeSandboxConfigured())
    throw new HttpError(503, "Sandbox payments are pending configuration. No payment order was created.");
  const amount = v.product === "CHAMBER_PRO" ? 799 : 99;
  if (v.product === "CHAMBER_PRO" && (await ownLawyer(owner))?.status !== "VERIFIED")
    throw new HttpError(403, "A verified advocate account is required.");
  if (v.product === "DOCUMENT_PACK") {
    const [t] = await db()
      .select({ id: trackers.id })
      .from(trackers)
      .where(and(eq(trackers.id, v.trackerId), eq(trackers.user_id, owner)));
    if (!t) throw new HttpError(404, "Tracker not found.");
  }
  await db()
    .insert(purchases)
    .values({
      id: v.id,
      owner,
      product: v.product,
      amount,
      ...(v.product === "DOCUMENT_PACK"
        ? {
            trackerId: v.trackerId,
            draft: v.draft,
            documentKind: v.documentKind,
            language: v.language,
          }
        : {}),
    })
    .onConflictDoNothing();
  const row = await ownedPurchase(owner, v.id);
  if (
    row.product !== v.product ||
    row.state !== "PENDING" ||
    (v.product === "DOCUMENT_PACK" && (v.trackerId !== row.trackerId || v.draft !== row.draft || v.documentKind !== row.documentKind || v.language !== row.language))
  )
    throw new HttpError(409, "Use a new order for a changed purchase.");
  const order = await gateway(
    "/orders",
    "POST",
    {
      order_id: row.id,
      order_amount: amount,
      order_currency: "INR",
      customer_details: { customer_id: owner, customer_phone: v.phone },
      ...(process.env.APP_ORIGIN
        ? { order_meta: { return_url: new URL("/purchases", process.env.APP_ORIGIN).href } }
        : {}),
    },
    row.id,
  );
  return { id: row.id, session: z.string().min(1).parse(order.payment_session_id) };
}
export async function reconcile(id: string) {
  const [purchase] = await db()
    .select()
    .from(purchases)
    .where(eq(purchases.id, z.uuid().parse(id)));
  if (!purchase || purchase.state !== "PENDING") return;
  const order = await gateway("/orders/" + id);
  if (
    order.order_id !== id ||
    order.order_currency !== "INR" ||
    Number(order.order_amount) !== purchase.amount
  )
    throw new HttpError(409, "Payment details do not match.");
  if (order.order_status !== "PAID") return;
  await db().transaction(async (tx) => {
    await tx.select({ id: users.id }).from(users).where(eq(users.id, purchase.owner)).for("update");
    const start = sql`greatest(now(),coalesce((select max(expires) from platform_purchases where owner=${purchase.owner} and product='CHAMBER_PRO' and state='PAID'),now()))`;
    const [changed] = await tx
      .update(purchases)
      .set({
        state: "PAID",
        paid: new Date(),
        ...(purchase.product === "CHAMBER_PRO"
          ? { starts: start, expires: sql`${start}+interval '1 month'` }
          : {}),
      })
      .where(and(eq(purchases.id, id), eq(purchases.state, "PENDING")))
      .returning({ id: purchases.id });
    if (changed)
      await tx.insert(platformAudit).values({ subject: id, event: "SANDBOX_PAYMENT_VERIFIED" });
  });
}
