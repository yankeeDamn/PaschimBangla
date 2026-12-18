import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  noticeReviews as notices,
  lawyers,
  users,
  platformAudit,
} from "@/db/schema";
import { verifiedOwner } from "./lawyer-service";
import { HttpError } from "./http";
export async function submitNotice(owner: string, input: unknown) {
  const { email, draft, consentVersion } = z
    .strictObject({
      email: z.email().toLowerCase(),
      draft: z.string().trim().min(1).max(30000),
      consent: z.literal("on"),
      consentVersion: z.literal("notice-v1").optional(),
    })
    .parse(input);
  return db().transaction(async (tx) => {
    const [advocate] = await tx
      .select({ id: lawyers.id })
      .from(lawyers)
      .innerJoin(users, eq(users.id, lawyers.userId))
      .where(
        and(
          eq(users.email, email),
          ne(users.id, owner),
          eq(lawyers.status, "VERIFIED"),
        ),
      )
      .for("share");
    if (!advocate)
      throw new HttpError(
        422,
        "Choose a different verified advocate who has already agreed to review your draft.",
      );
    const [row] = await tx
      .insert(notices)
      .values({ owner, advocate: advocate.id, draft })
      .returning({ id: notices.id });
    await tx
      .insert(platformAudit)
      .values({ actor: owner, subject: row.id, event: "NOTICE_SUBMITTED" });
    if (consentVersion === "notice-v1") await tx.insert(platformAudit).values({ actor: owner, subject: row.id, event: "NOTICE_CONSENT_V1" });
  });
}
export async function decideNotice(owner: string, input: unknown) {
  const v = z
    .strictObject({
      id: z.uuid(),
      state: z.enum(["APPROVED", "RETURNED"]),
      feedback: z.string().trim().max(2000),
    })
    .parse(input);
  return db().transaction(async (tx) => {
    const advocate = await verifiedOwner(tx, owner);
    const [row] = await tx
      .update(notices)
      .set({ state: v.state, feedback: v.feedback })
      .where(
        and(
          eq(notices.id, v.id),
          eq(notices.advocate, advocate.id),
          eq(notices.state, "SUBMITTED"),
        ),
      )
      .returning({ id: notices.id });
    if (!row) throw new HttpError(409, "The draft is unavailable for review.");
    await tx
      .insert(platformAudit)
      .values({ actor: owner, subject: row.id, event: "NOTICE_" + v.state });
  });
}
