import test from "node:test";
import assert from "node:assert/strict";
import { jurisdictionInput, publishedJurisdictions, type JurisdictionRecord } from "../src/lib/jurisdiction-mapping";
const fixture: JurisdictionRecord = {localityId:143,kind:"ASSEMBLY",authorityId:"synthetic-test",authorityName:"Synthetic test only",source:"https://example.gov.in/test",checked:"2026-01-01",evidence:"Synthetic test fixture, not real evidence",status:"PUBLISHED",verifiedOn:"2026-01-01"};
test("exact published mapping only",()=>{
 assert.equal(publishedJurisdictions(143,[fixture]).length,1);
 assert.equal(publishedJurisdictions(2001,[fixture]).length,0);
 assert.equal(publishedJurisdictions(143,[{...fixture,status:"DRAFT"}]).length,0);
 assert.equal(publishedJurisdictions(143,[{...fixture,verifiedOn:null}]).length,0);
});
test("ambiguous mapping fails closed",()=>assert.equal(publishedJurisdictions(143,[fixture,{...fixture,authorityId:"other"}]).length,0));
test("reject nonofficial and insecure sources",()=>{
 const {status,verifiedOn,...input}=fixture;
 assert.equal(jurisdictionInput.safeParse({...input,source:"https://gov.in.example.com"}).success,false);
 assert.equal(jurisdictionInput.safeParse({...input,source:"http://example.gov.in"}).success,false);
});
