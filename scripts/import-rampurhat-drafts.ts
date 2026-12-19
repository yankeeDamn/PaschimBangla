// Imports the Rampurhat representative records as DRAFTS. Dry run unless --apply is passed.
// Idempotent and non-destructive: a locality/role that already has any record (draft, verified or published,
// including admin edits) is skipped, never overwritten. Nothing is published by this script.
import "dotenv/config";
import { inArray } from "drizzle-orm";
import { db, getPool } from "../src/db";
import { representatives as r, platformAudit } from "../src/db/schema";
import { representativeInput, isOfficialSource } from "../src/lib/representative-input";
import { rampurhatDrafts, RAMPURHAT_BATCH } from "../src/data/rampurhat-representatives";

export function validatedDrafts() {
  return rampurhatDrafts.map((row) => {
    const parsed = representativeInput.parse(row);
    if (!isOfficialSource(parsed.source)) throw new Error("Source host is not on the official allowlist: " + parsed.source);
    return parsed;
  });
}
export async function applyDrafts(rows: ReturnType<typeof validatedDrafts>) {
  return db().transaction(async (tx) => {
    const existing = await tx.select({ localityId: r.localityId, role: r.role }).from(r)
      .where(inArray(r.localityId, [...new Set(rows.map((x) => x.localityId))]));
    const taken = new Set(existing.map((x) => x.localityId + ":" + x.role));
    const fresh = rows.filter((x) => !taken.has(x.localityId + ":" + x.role));
    if (!fresh.length) return { inserted: 0, skipped: rows.length };
    // status stays at its DRAFT default and verified_on stays null.
    const inserted = await tx.insert(r).values(fresh).onConflictDoNothing().returning({ id: r.id });
    if (inserted.length) await tx.insert(platformAudit).values(inserted.map((x) => ({ actor: null, subject: String(x.id), event: "REP_IMPORT_SCRIPT" })));
    return { inserted: inserted.length, skipped: rows.length - inserted.length };
  });
}
async function main() {
  const rows = validatedDrafts();
  if (!process.argv.includes("--apply")) {
    console.log(JSON.stringify({ mode: "dry-run", batch: RAMPURHAT_BATCH, records: rows.length }));
    return;
  }
  console.log(JSON.stringify({ mode: "apply", batch: RAMPURHAT_BATCH, ...(await applyDrafts(rows)) }));
}
if (process.argv[1]?.endsWith("import-rampurhat-drafts.ts")) {
  main().then(() => (process.argv.includes("--apply") ? getPool().end() : undefined)).catch((error) => { console.error(error instanceof Error ? error.message : error); process.exit(1); });
}
