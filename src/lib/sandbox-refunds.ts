import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { platformAudit, purchases } from "@/db/schema";
import { gateway } from "./billing";
import { HttpError } from "./http";
export function refundResult(order: string, amount: number, value: unknown) {
  const result = z
    .object({
      order_id: z.string(),
      refund_id: z.string(),
      refund_amount: z.coerce.number(),
      refund_status: z.string(),
    })
    .parse(value);
  if (
    result.order_id !== order ||
    result.refund_id !== refundId(order) ||
    result.refund_amount !== amount
  )
    throw new HttpError(409, "Refund details do not match the purchase.");
  return result.refund_status === "SUCCESS"
    ? "REFUNDED"
    : ["FAILED", "CANCELLED"].includes(result.refund_status)
      ? "PAID"
      : "REFUND_PENDING";
}
function refundId(order: string) {
  return "r" + order.replaceAll("-", "");
}
export async function sandboxRefund(actor: string, id: string) {
  z.uuid().parse(id);
  const row = await db().transaction(async (tx) => {
    const [p] = await tx
      .select({ state: purchases.state, amount: purchases.amount })
      .from(purchases)
      .where(eq(purchases.id, id))
      .for("update");
    if (!p || !["PAID", "REFUND_PENDING"].includes(p.state))
      throw new HttpError(409, "This purchase is unavailable for refund.");
    if (p.state === "PAID") {
      await tx
        .update(purchases)
        .set({ state: "REFUND_PENDING" })
        .where(eq(purchases.id, id));
      await tx
        .insert(platformAudit)
        .values({ actor, subject: id, event: "SANDBOX_REFUND_REQUESTED" });
    }
    return p;
  });
  const path = "/orders/" + id + "/refunds";
  // Re-submit with the same identifiers after a timeout. This cannot create a second refund.
  const key = refundId(id);
  try {
    await gateway(
      path,
      "POST",
      { refund_id: key, refund_amount: row.amount },
      id,
    );
  } catch (error) {
    if (row.state === "PAID") throw error;
  }
  const result = refundResult(id, row.amount, await gateway(path + "/" + key));
  if (result !== "REFUND_PENDING")
    await db().transaction(async (tx) => {
      const rows = await tx
        .update(purchases)
        .set({ state: result })
        .where(and(eq(purchases.id, id), eq(purchases.state, "REFUND_PENDING")))
        .returning({ id: purchases.id });
      if (rows.length)
        await tx
          .insert(platformAudit)
          .values({
            actor,
            subject: id,
            event:
              result === "REFUNDED"
                ? "SANDBOX_REFUND_VERIFIED"
                : "SANDBOX_REFUND_UNSUCCESSFUL",
          });
    });
}
