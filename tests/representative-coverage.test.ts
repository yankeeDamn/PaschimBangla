import assert from "node:assert/strict";
import test from "node:test";
import { civicLocalities } from "../src/data/birbhum-deep-localities";
import { coverage, coverageLabel, expectedRoles, expectedSeats, missingRoles, recordsForLocality, verifiedOnAfter } from "../src/lib/representative-coverage";

const byName = (kind: string, name: string, parentId?: number) =>
  civicLocalities.find((l) => l.kind === kind && l.name === name && (parentId === undefined || ("parentId" in l && l.parentId === parentId)))!;
const kharun = byName("Gram panchayat", "KHARUN", 121);
const ward1 = civicLocalities.find((l) => l.id === 2001)!;
const rec = (localityId: number, role: string, seat = "x") => ({ localityId, role, seat });

test("expected seats come from the locality index and cover all 18 Rampurhat wards", () => {
  const seats = expectedSeats();
  assert.equal(seats.filter((s) => s.role === "Councillor").length, 18);
  assert.equal(seats.filter((s) => s.role === "BDO").length, 8);
  assert.equal(seats.filter((s) => s.role === "Sabhapati").length, 8);
  assert.equal(seats.filter((s) => s.role === "SDO").length, 1);
  assert.equal(seats.filter((s) => s.role === "Pradhan").length,
    civicLocalities.filter((l) => l.kind === "Gram panchayat" && "parentId" in l && l.parentId >= 121 && l.parentId <= 128).length);
});
test("localities outside the Rampurhat scope expect nothing", () => {
  const suriGp = civicLocalities.find((l) => l.kind === "Gram panchayat" && "parentId" in l && l.parentId === 110)!;
  assert.deepEqual(expectedRoles(suriGp), []);
  assert.equal(coverageLabel(suriGp, []), "");
});
test("with no records every seat is missing", () => {
  const c = coverage([]);
  assert.equal(c.summary.MISSING, c.summary.expected);
  assert.equal(c.summary.PUBLISHED + c.summary.VERIFIED + c.summary.DRAFT, 0);
});
test("coverage keeps the most advanced state per seat and counts groups", () => {
  const c = coverage([
    { localityId: 2001, role: "Councillor", status: "DRAFT" }, { localityId: 2001, role: "Councillor", status: "PUBLISHED" },
    { localityId: 2002, role: "Councillor", status: "VERIFIED" }, { localityId: kharun.id, role: "Pradhan" },
  ]);
  assert.equal(c.summary.PUBLISHED, 1); assert.equal(c.summary.VERIFIED, 1); assert.equal(c.summary.DRAFT, 1);
  assert.equal(c.groups.find((g) => g.group === "Rampurhat Municipality")!.expected, 18 + 3);
  assert.ok(c.missing.every((m) => m.localityId !== 2001));
});
test("administrative offices flow down the hierarchy but electoral and police records never do", () => {
  const published = [rec(121, "BDO"), rec(121, "Sabhapati"), rec(103, "SDO"), rec(143, "MLA"), rec(143, "IC"), rec(2001, "Councillor")];
  const gp = recordsForLocality(kharun, published);
  assert.deepEqual(gp.inherited.map((r) => r.role).sort(), ["BDO", "SDO", "Sabhapati"]);
  const ward = recordsForLocality(ward1, published);
  assert.deepEqual(ward.exact.map((r) => r.role), ["Councillor"]);
  assert.equal(ward.inherited.some((r) => r.role === "MLA" || r.role === "IC"), false, "no constituency or police inference");
});
test("missing roles list what is not yet published", () => {
  assert.deepEqual(missingRoles(kharun, []).sort(), ["BDO", "Pradhan", "SDO", "Sabhapati"]);
  assert.deepEqual(missingRoles(kharun, [rec(kharun.id, "Pradhan")]).sort(), ["BDO", "SDO", "Sabhapati"]);
  assert.equal(coverageLabel(ward1, [rec(2001, "Councillor")]), "1 of 1 expected records published");
});
test("verification dates: stamped on verify, kept on publish, cleared on unpublish, never null once public", () => {
  assert.equal(verifiedOnAfter("VERIFIED", null, "2026-12-20"), "2026-12-20");
  assert.equal(verifiedOnAfter("PUBLISHED", "2026-12-19", "2026-12-20"), "2026-12-19");
  assert.equal(verifiedOnAfter("PUBLISHED", null, "2026-12-20"), "2026-12-20", "legacy verified rows can still be published");
  assert.equal(verifiedOnAfter("DRAFT", "2026-12-19", "2026-12-20"), null);
});
