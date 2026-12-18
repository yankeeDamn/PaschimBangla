import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { platformAudit, users } from "@/db/schema";
import { records, events, verified, revision, reasons } from "./source-register";

export async function recordDecision(actor: string, key: string, event: string, previous?: number) {
  if (!records.some(row => row.key === key) || !events.includes(event)) throw Error("Unknown directory entry.");
  await db().transaction(async tx => {
    const [user] = await tx.select({role: users.role}).from(users).where(eq(users.id, actor)).for("share");
    const isReport = Object.hasOwn(reasons, event);
    if (!user || user.role !== (isReport ? "CUSTOMER" : "SUPER_ADMIN")) throw Error("Account cannot submit this decision.");
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${key}))`);
    const [last] = await tx.select().from(platformAudit)
      .where(and(eq(platformAudit.subject,key),inArray(platformAudit.event,events)))
      .orderBy(desc(platformAudit.id)).limit(1);
    if (isReport && last && Object.hasOwn(reasons,last.event)) return;
    if (!isReport && previous !== (last?.id ?? 0)) throw Error("This entry changed. Refresh before deciding.");
    if (!isReport && event !== verified && event !== revision) throw Error("Invalid decision.");
    await tx.insert(platformAudit).values({actor,subject:key,event});
  });
}
