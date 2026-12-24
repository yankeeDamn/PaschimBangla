import { test } from "node:test";
import assert from "node:assert/strict";
import { complaintLetter, readCases } from "../src/lib/citizen";
import { districtNamesBn, issues } from "../src/data/citizen-content";
import { districtSeed } from "../src/data/districts";

test("complaint letter carries the citizen's details in both languages", () => {
  const details = { subject: "Streetlight", place: "Station Road", district: "Birbhum", details: "Broken", name: "A Citizen" };
  for (const lang of ["en", "bn"] as const) {
    const letter = complaintLetter(lang, details);
    for (const value of Object.values(details)) assert.ok(letter.includes(value));
  }
});
test("saved cases from browser storage are validated", () => {
  const good = { id: "1", issue: 0, title: "t", reference: "", followUp: "", status: 0 };
  assert.deepEqual(readCases([good, null, { ...good, issue: issues.length }, { ...good, status: 9 }], issues.length), [good]);
  assert.deepEqual(readCases("junk", issues.length), []);
});
test("every district has a Bangla name", () => {
  for (const d of districtSeed) assert.ok(districtNamesBn[d.name], d.name);
});
