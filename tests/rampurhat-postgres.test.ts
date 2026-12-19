import assert from "node:assert/strict";
import test from "node:test";
import { eq, inArray } from "drizzle-orm";
import { db, getPool } from "../src/db";
import { platformAudit, representatives } from "../src/db/schema";
import { applyDrafts, validatedDrafts } from "../scripts/import-rampurhat-drafts";
import { RAMPURHAT_BATCH } from "../src/data/rampurhat-representatives";

test("migration 0007 and the draft import behave on PostgreSQL", { skip: !process.env.TEST_DATABASE_URL }, async () => {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  const d = db();
  const rows = validatedDrafts();
  const cleanup = async () => {
    const ids = (await d.select({ id: representatives.id }).from(representatives).where(eq(representatives.importBatch, RAMPURHAT_BATCH))).map((x) => String(x.id));
    if (ids.length) await d.delete(platformAudit).where(inArray(platformAudit.subject, ids));
    await d.delete(representatives).where(eq(representatives.importBatch, RAMPURHAT_BATCH));
  };
  await cleanup();
  try {
    // A pre-existing admin record for ward 1 must survive the import untouched.
    const [admin] = await d.insert(representatives).values({ localityId: 2001, role: "Councillor", seat: "ward 1", name: "Admin entered", source: "https://rampurhatmunicipality.in/councilors.html", checked: "2026-12-01", status: "DRAFT" }).returning();
    const first = await applyDrafts(rows);
    assert.equal(first.inserted, rows.length - 1);
    assert.equal(first.skipped, 1);
    assert.deepEqual(await applyDrafts(rows), { inserted: 0, skipped: rows.length }, "second run is idempotent");
    const imported = await d.select().from(representatives).where(eq(representatives.importBatch, RAMPURHAT_BATCH));
    assert.equal(imported.length, rows.length - 1);
    assert.ok(imported.every((x) => x.status === "DRAFT" && x.verifiedOn === null && x.revision === 1));
    const [kept] = await d.select().from(representatives).where(eq(representatives.id, admin.id));
    assert.equal(kept.name, "Admin entered");
    // The database refuses a verified or published record without a human verification date.
    const target = imported[0];
    await assert.rejects(d.update(representatives).set({ status: "VERIFIED" }).where(eq(representatives.id, target.id)), (error: unknown) => {
      const cause = (error as { cause?: { code?: string; constraint?: string } }).cause;
      return cause?.code === "23514" && cause?.constraint === "civic_rep_verified_date";
    });
    await d.update(representatives).set({ status: "VERIFIED", verifiedOn: "2026-12-19" }).where(eq(representatives.id, target.id));
    await d.delete(representatives).where(eq(representatives.id, admin.id));
  } finally {
    await cleanup();
    await d.delete(representatives).where(eq(representatives.name, "Admin entered"));
    await getPool().end();
  }
});
