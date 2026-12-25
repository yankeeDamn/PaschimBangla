import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { citizenCases } from "@/db/schema";
import type { CitizenCaseInput } from "./citizen-case-data";

export async function listCitizenCases(userId: string) {
  return db().select({
    id: citizenCases.clientId,
    issue: citizenCases.issue,
    title: citizenCases.title,
    reference: citizenCases.reference,
    followUp: citizenCases.followUp,
    status: citizenCases.status,
  }).from(citizenCases)
    .where(eq(citizenCases.userId, userId))
    .orderBy(desc(citizenCases.updatedAt));
}

export async function saveCitizenCases(userId: string, cases: CitizenCaseInput[]) {
  return db().transaction(async (tx) => {
    for (const item of cases) {
      await tx.insert(citizenCases).values({
        userId, clientId: item.id, issue: item.issue, title: item.title,
        reference: item.reference, followUp: item.followUp, status: item.status,
      }).onConflictDoUpdate({
        target: [citizenCases.userId, citizenCases.clientId],
        set: {
          issue: item.issue, title: item.title, reference: item.reference,
          followUp: item.followUp, status: item.status, updatedAt: sql`now()`,
        },
      });
    }
    return tx.select({
      id: citizenCases.clientId,
      issue: citizenCases.issue,
      title: citizenCases.title,
      reference: citizenCases.reference,
      followUp: citizenCases.followUp,
      status: citizenCases.status,
    }).from(citizenCases).where(eq(citizenCases.userId, userId))
      .orderBy(desc(citizenCases.updatedAt));
  });
}

export async function deleteCitizenCases(userId: string, ids: string[]) {
  const rows = await db().delete(citizenCases).where(
    and(eq(citizenCases.userId, userId), inArray(citizenCases.clientId, ids)),
  ).returning({ id: citizenCases.clientId });
  return rows.length;
}
