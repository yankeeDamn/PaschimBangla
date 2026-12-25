import { test } from "node:test";
import assert from "node:assert/strict";
import { citizenCaseBatch, citizenCaseDelete } from "../src/lib/citizen-case-data";

const valid = { id: "device-123", issue: 1, title: "Road repair · Suri", reference: "REF-12", followUp: "2027-01-10", status: 1 };

test("citizen account sync accepts the minimal case record", () => {
  assert.deepEqual(citizenCaseBatch.parse({ cases: [valid] }).cases[0], valid);
});
test("citizen account sync rejects narrative-sized and malformed identifiers", () => {
  assert.equal(citizenCaseBatch.safeParse({ cases: [{ ...valid, id: "../other-user" }] }).success, false);
  assert.equal(citizenCaseBatch.safeParse({ cases: [{ ...valid, title: "x".repeat(301) }] }).success, false);
  assert.equal(citizenCaseBatch.safeParse({ cases: [{ ...valid, status: 8 }] }).success, false);
  assert.equal(citizenCaseBatch.safeParse({ cases: [{ ...valid, followUp: "not-a-date" }] }).success, false);
});
test("citizen case deletion requires bounded client ids", () => {
  assert.equal(citizenCaseDelete.safeParse({ ids: ["device-123"] }).success, true);
  assert.equal(citizenCaseDelete.safeParse({ ids: ["../other-user"] }).success, false);
});
