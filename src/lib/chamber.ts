import { and, asc, eq, lte, gt, sql } from "drizzle-orm";
import { z } from "zod";
import { db, type Tx } from "@/db";
import {
  chamberClients as clients,
  chamberCases as cases,
  chamberIntakes as intakes,
  purchases,
  platformAudit,
} from "@/db/schema";
import { verifiedOwner } from "./lawyer-service";
import { HttpError } from "./http";
import { users } from "@/db/schema";
import { isChamberPilotEmail } from "./chamber-pilot";
async function access(tx: Tx, owner: string) {
  await verifiedOwner(tx, owner);
  const [account] = await tx.select({ email: users.email }).from(users).where(eq(users.id, owner)).limit(1);
  if (isChamberPilotEmail(account?.email)) return;
  const [grant] = await tx
    .select({ id: purchases.id })
    .from(purchases)
    .where(
      and(
        eq(purchases.owner, owner),
        eq(purchases.product, "CHAMBER_PRO"),
        eq(purchases.state, "PAID"),
        lte(purchases.starts, sql`now()`),
        gt(purchases.expires, sql`now()`),
      ),
    )
    .limit(1)
    .for("share");
  if (!grant) throw new HttpError(403, "An active Chamber Pro subscription is required.");
}
export function assertChamberAccess(owner: string) {
  return db().transaction((tx) => access(tx, owner));
}
export function chamber(owner: string) {
  return db().transaction(async (tx) => {
    await access(tx, owner);
    const people = await tx
      .select()
      .from(clients)
      .where(eq(clients.owner, owner))
      .orderBy(asc(clients.name));
    const matters = await tx
      .select()
      .from(cases)
      .where(eq(cases.owner, owner))
      .orderBy(asc(cases.hearing), asc(cases.title));
    const [form] = await tx.select().from(intakes).where(eq(intakes.owner, owner));
    return { people, matters, fields: form?.fields ?? [] };
  });
}
const label = z.string().trim().min(1).max(100),
  day = z.iso.date().nullable();
const edit = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("form"),
    fields: z
      .array(label)
      .max(15)
      .refine((v) => new Set(v).size === v.length),
  }),
  z.strictObject({
    action: z.literal("client"),
    id: z.uuid().optional(),
    name: label,
    phone: z
      .string()
      .regex(/^\d{10}$/)
      .nullable(),
    intake: z.record(label, z.string().trim().max(500)),
  }),
  z.strictObject({
    action: z.literal("case"),
    id: z.uuid().optional(),
    client: z.uuid(),
    title: label,
    status: z.enum(["OPEN", "CLOSED"]),
    hearing: day,
    notes: z.string().trim().max(5000),
  }),
]);
export function saveChamber(owner: string, input: unknown) {
  const v = edit.parse(input);
  return db().transaction(async (tx) => {
    await access(tx, owner);
    let subject: string = owner;
    if (v.action === "form") {
      await tx
        .insert(intakes)
        .values({ owner, fields: v.fields })
        .onConflictDoUpdate({ target: intakes.owner, set: { fields: v.fields } });
    } else if (v.action === "client") {
      const [form] = await tx.select().from(intakes).where(eq(intakes.owner, owner));
      const allowed = form?.fields ?? [];
      const [old] = v.id
        ? await tx
            .select()
            .from(clients)
            .where(and(eq(clients.id, v.id), eq(clients.owner, owner)))
            .for("update")
        : [];
      if (v.id && !old) throw new HttpError(404, "Client unavailable.");
      if (Object.keys(v.intake).some((k) => !allowed.includes(k)))
        throw new HttpError(422, "The intake form changed. Refresh and try again.");
      const values = { name: v.name, phone: v.phone, intake: { ...old?.intake, ...v.intake } };
      const [row] = old
        ? await tx
            .update(clients)
            .set(values)
            .where(and(eq(clients.id, old.id), eq(clients.owner, owner)))
            .returning({ id: clients.id })
        : await tx
            .insert(clients)
            .values({ owner, ...values })
            .returning({ id: clients.id });
      subject = row.id;
    } else {
      const [client] = await tx
        .select({ id: clients.id })
        .from(clients)
        .where(and(eq(clients.id, v.client), eq(clients.owner, owner)));
      if (!client) throw new HttpError(404, "Client unavailable.");
      const values = {
        client: v.client,
        title: v.title,
        status: v.status,
        hearing: v.hearing,
        notes: v.notes,
      };
      const [row] = v.id
        ? await tx
            .update(cases)
            .set(values)
            .where(and(eq(cases.owner, owner), eq(cases.id, v.id)))
            .returning({ id: cases.id })
        : await tx
            .insert(cases)
            .values({ owner, ...values })
            .returning({ id: cases.id });
      if (!row) throw new HttpError(404, "Case unavailable.");
      subject = row.id;
    }
    await tx
      .insert(platformAudit)
      .values({ actor: owner, subject, event: "CHAMBER_" + v.action.toUpperCase() + "_SAVED" });
  });
}
export type ChamberData = Awaited<ReturnType<typeof chamber>>;
export function csvCell(value: string) {
  return (
    '"' + (/^[\s]*[=+@-]|^[\t\r\n]/.test(value) ? "'" : "") + value.replaceAll('"', '""') + '"'
  );
}
