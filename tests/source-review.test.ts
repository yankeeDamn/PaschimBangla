import test from "node:test";
import assert from "node:assert/strict";
import { records, reviewState, verified, revision } from "../src/lib/source-register";
import { districtSeed } from "../src/data/districts";
import { administrationContact } from "../src/data/administration";
test("Each district has an administration contact and each review key is unique",()=>{
  for (const d of districtSeed) assert.ok(administrationContact(d.name),d.name);
  assert.equal(new Set(records.map(r=>r.key)).size,records.length);
});
test("Record verification expires at thirty days and reports reopen review",()=>{
  assert.equal(reviewState(),"Awaiting review");
  assert.equal(reviewState(verified,new Date(0),30*86400000-1),"Verified");
  assert.equal(reviewState(verified,new Date(0),30*86400000),"Review due");
  assert.equal(reviewState("DIRECTORY_REPORT_CONTACT",new Date()),"Correction requested");
  assert.equal(reviewState(revision,new Date()),"Needs revision");
});