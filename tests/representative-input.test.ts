import {test} from "node:test";
import assert from "node:assert/strict";
import {representativeInput,batchInput} from "../src/lib/representative-input";
const sample={localityId:2001,role:"Councillor",seat:" Ward 1 ",name:"Test fixture",source:"https://example.gov.in/record",checked:"2020-01-01"};
test("normalises seat and accepts known locality",()=>assert.equal(representativeInput.parse(sample).seat,"ward 1"));
test("rejects unknown locality and unsafe source",()=>{assert.equal(representativeInput.safeParse({...sample,localityId:-1}).success,false);assert.equal(representativeInput.safeParse({...sample,source:"javascript:alert(1)"}).success,false)});
test("rejects client-supplied publication state",()=>assert.equal(representativeInput.safeParse({...sample,status:"PUBLISHED"}).success,false));
test("limits import size",()=>assert.equal(batchInput.safeParse(Array(101).fill(sample)).success,false));
