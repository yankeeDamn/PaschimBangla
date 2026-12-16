import test from "node:test";
import assert from "node:assert/strict";
import { rtiDraft } from "../src/lib/civic-drafts";
test("RTI template supports both languages without inventing missing facts",()=>{
 const input={authority:"",subject:"Road records",records:"Copies of work orders",applicant:"",address:"",date:""};
 assert.match(rtiDraft(input,"EN"),/section 6\(1\)/);
 assert.match(rtiDraft(input,"BN"),/ধারা ৬/);
 assert.match(rtiDraft(input,"BILINGUAL"),/Copies of work orders/);
 assert.match(rtiDraft(input,"EN"),/________________/);
 assert.ok(!rtiDraft(input,"EN").includes("প্রাপক"));
});
