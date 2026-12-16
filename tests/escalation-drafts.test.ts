import test from "node:test";
import assert from "node:assert/strict";
import { escalationDraft } from "../src/lib/civic-drafts";
test("follow-up drafts preserve supplied facts and do not invent authority",()=>{
 const input={authority:"",subject:"Road complaint",records:"Reference 123",applicant:"",address:"",date:""};
 assert.match(escalationDraft(input,"EN"),/To: ________________/);
 assert.match(escalationDraft(input,"BN"),/প্রাপক/);
 assert.match(escalationDraft(input,"BILINGUAL"),/Reference 123/);
 assert.ok(!escalationDraft(input,"EN").includes("প্রাপক"));
});
