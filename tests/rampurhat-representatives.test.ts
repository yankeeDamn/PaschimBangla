import assert from "node:assert/strict";
import test from "node:test";
import assembly from "../src/data/assembly.json";
import { rampurhatDrafts } from "../src/data/rampurhat-representatives";
import { civicLocalities } from "../src/data/birbhum-deep-localities";
import { coverage } from "../src/lib/representative-coverage";
import { isOfficialSource, representativeInput } from "../src/lib/representative-input";
import { validatedDrafts } from "../scripts/import-rampurhat-drafts";

test("every Rampurhat draft passes the same validation as the admin form", () => {
  assert.equal(validatedDrafts().length, rampurhatDrafts.length);
});
test("every draft cites an official https source", () => {
  for (const r of rampurhatDrafts) assert.ok(isOfficialSource(r.source) && r.source.startsWith("https://"), r.source);
  assert.equal(isOfficialSource("https://birbhum.gov.in.evil.example/x"), false);
  assert.equal(isOfficialSource("https://notbirbhumdprdo.in/x"), false);
  assert.equal(isOfficialSource("https://example.com/gov.in"), false);
});
test("seats are unique per locality and role, so the import cannot collide with itself", () => {
  const keys = rampurhatDrafts.map((r) => r.localityId + ":" + r.role);
  assert.equal(new Set(keys).size, keys.length);
  const seats = rampurhatDrafts.map((r) => r.localityId + ":" + r.role + ":" + r.seat.toLowerCase());
  assert.equal(new Set(seats).size, seats.length);
});
test("all 18 Rampurhat wards have exactly one councillor draft", () => {
  const wards = rampurhatDrafts.filter((r) => r.role === "Councillor").map((r) => r.localityId).sort((a, b) => a - b);
  assert.deepEqual(wards, Array.from({ length: 18 }, (_, i) => 2001 + i));
});
test("drafts cannot carry publication or verification state", () => {
  assert.equal(representativeInput.safeParse({ ...rampurhatDrafts[0], status: "PUBLISHED" }).success, false);
  assert.equal(representativeInput.safeParse({ ...rampurhatDrafts[0], verifiedOn: "2026-12-19" }).success, false);
});
test("panchayat and block records carry a staleness warning; electoral and police rows a mapping note", () => {
  for (const r of rampurhatDrafts.filter((x) => ["Pradhan", "Sabhapati", "BDO"].includes(x.role))) assert.ok(r.stalenessNote.length > 20, r.seat);
  for (const r of rampurhatDrafts.filter((x) => ["MLA", "MP", "IC"].includes(x.role))) assert.ok(r.mappingNote.length > 20, r.seat);
});
test("no constituency or police record is attached below the municipality (no boundary inference)", () => {
  for (const r of rampurhatDrafts.filter((x) => ["MLA", "MP", "IC"].includes(x.role))) {
    const l = civicLocalities.find((x) => x.id === r.localityId)!;
    assert.equal(l.kind, "Municipality");
  }
});
test("the MLA draft agrees with the seeded assembly record for AC 291", () => {
  const seed = assembly.find((a) => a.constituency_no === 291)!;
  const draft = rampurhatDrafts.find((r) => r.role === "MLA")!;
  assert.equal(draft.name, seed.mla_name);
  assert.match(draft.source, /S25291/);
});
test("drafts agree with the earlier Ward 1 and Kusumba pilots", () => {
  assert.equal(rampurhatDrafts.find((r) => r.localityId === 2001)!.name, "Astam Mondal");
  const kusumba = civicLocalities.find((l) => l.kind === "Gram panchayat" && l.name === "KUSUMBA")!;
  assert.equal(rampurhatDrafts.find((r) => r.localityId === kusumba.id)!.name, "Sahajadi Safeda Begum");
});
test("nothing is published and gaps stay visible, including Kaluha GP with no listed pradhan", () => {
  const c = coverage(rampurhatDrafts.map((r) => ({ localityId: r.localityId, role: r.role, status: "DRAFT" as const })));
  assert.equal(c.summary.PUBLISHED + c.summary.VERIFIED, 0);
  assert.equal(c.summary.DRAFT, rampurhatDrafts.length);
  const kaluha = civicLocalities.find((l) => l.kind === "Gram panchayat" && l.name === "KALUHA")!;
  assert.ok(c.missing.some((m) => m.localityId === kaluha.id && m.role === "Pradhan"));
});
