import assert from "node:assert/strict";
import test from "node:test";
import { civicLocalities, deepLocalities, localityChildren, localityParent, localityPath, searchDeepLocalities } from "../src/data/birbhum-deep-localities";

test("deep directory contains 167 GPs in 19 blocks, 18 wards, and three sourced villages", () => {
  const gps = deepLocalities.filter((x) => x.kind === "Gram panchayat");
  assert.equal(gps.length, 167);
  assert.equal(new Set(gps.map((x) => x.parentId)).size, 19);
  assert.equal(deepLocalities.filter((x) => x.kind === "Municipal ward").length, 18);
  assert.equal(deepLocalities.filter((x) => x.kind === "Village").length, 3);
  assert.equal(new Set(civicLocalities.map((x) => x.id)).size, civicLocalities.length);
  for (const entry of deepLocalities) {
    const parent = localityParent(entry);
    assert.ok(parent);
    assert.equal(parent.kind, entry.kind === "Gram panchayat" ? "Development block" : entry.kind === "Village" ? "Gram panchayat" : "Municipality");
    assert.ok(entry.source.startsWith("https://"));
  }
});
test("hierarchy navigates subdivision, block, GP and village without guessing urban boundaries", () => {
  const village = deepLocalities.find((x) => x.id === 3001)!;
  assert.deepEqual(localityPath(village).map((x) => x.name), ["Rampurhat", "Rampurhat I", "KUSUMBA", "Chakaipur"]);
  assert.equal(localityChildren(121).length, 9);
  assert.equal(localityChildren(122).length, 9);
  assert.equal(localityChildren(143).length, 18);
  assert.deepEqual(localityChildren(1131).map((x) => x.id), [3001]);
});
test("deep search uses supported aliases and never treats a block number or PIN as ward", () => {
  assert.ok(searchDeepLocalities("কুসুম্বা").some((x) => x.id === 1131));
  assert.ok(searchDeepLocalities("Chakaipur").some((x) => x.id === 3001));
  assert.deepEqual(searchDeepLocalities("Rampurhat ward 12").map((x) => x.id), [2012]);
  assert.deepEqual(searchDeepLocalities("রামপুরহাট ওয়ার্ড ২").map((x) => x.id), [2002]);
  assert.ok(searchDeepLocalities("Rampurhat II").every((x) => x.kind !== "Municipal ward"));
  assert.deepEqual(searchDeepLocalities("731224"), []);
  assert.deepEqual(searchDeepLocalities(""), []);
});
