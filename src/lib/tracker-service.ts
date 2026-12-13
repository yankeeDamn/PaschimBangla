import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { guides, trackers } from "@/db/schema";
import { HttpError } from "./http";
import { trackerInput } from "./tracker-data";

export function saveTracker(userId: string, input: unknown, id?: string, revision?: string) {
  const values = trackerInput.parse(input);
  return db().transaction(async (tx) => {
    const predicate = and(
      eq(trackers.user_id, userId),
      eq(trackers.id, id ?? "00000000-0000-0000-0000-000000000000"),
    );
    const [old] = id ? await tx.select().from(trackers).where(predicate).for("update") : [];
    if (id && !old) throw new HttpError(404, "Tracker not found.");
    if (old && revision !== old.updated_at)
      throw new HttpError(409, "This tracker was edited elsewhere. Refresh it before saving.");
    let snapshot = old?.category === values.category ? old.guide_snapshot : null;
    if (!snapshot) {
      const [guide] = await tx
        .select({
          title: guides.title,
          steps: guides.steps,
          required_documents: guides.required_documents,
          timeline: guides.timeline,
        })
        .from(guides)
        .where(eq(guides.category, values.category));
      snapshot = guide ?? null;
    }
    const completed = [...new Set(values.completed_checklist_steps)].sort((a, b) => a - b);
    if (completed.some((n) => !snapshot?.steps.some((s) => s.step_no === n)))
      throw new HttpError(422, "The selected step does not belong to this checklist.");
    const row = { ...values, completed_checklist_steps: completed, guide_snapshot: snapshot };
    const [saved] = old
      ? await tx
          .update(trackers)
          .set({
            ...row,
            updated_at: sql.raw(
              "greatest(clock_timestamp(), updated_at + interval '1 microsecond')",
            ),
          })
          .where(predicate)
          .returning()
      : await tx
          .insert(trackers)
          .values({ ...row, user_id: userId })
          .returning();
    return saved;
  });
}
