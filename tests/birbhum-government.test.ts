import assert from "node:assert/strict";
import test from "node:test";
import { governmentOffices, officesForLocality, parseLocalityId, searchOffices, publicServices, searchServices } from "../src/data/birbhum-government";
test("Birbhum has five district offices, three SDOs, 19 BDO offices and six municipalities", () => {
  assert.equal(governmentOffices.length, 33);
  assert.equal(new Set(governmentOffices.map((x) => x.id)).size, 33);
  assert.equal(governmentOffices.filter((x) => x.id.startsWith("bdo-")).length, 19);
  assert.equal(governmentOffices.filter((x) => x.id.startsWith("bdo-") && x.name).length, 2);
  assert.equal(governmentOffices.filter((x) => x.id.startsWith("municipality-") && x.email).length, 6);
  assert.ok(governmentOffices.every((x) => x.source.startsWith("https://")));
});
test("rural child locality resolves administrative parents without guessing municipal boundaries", () => {
  const ids = officesForLocality(3001).map((x) => x.id);
  assert.ok(ids.includes("dm") && ids.includes("sdo-103") && ids.includes("bdo-121"));
  assert.ok(!ids.includes("bdo-122") && !ids.includes("municipality-143"));
  const ward = officesForLocality(2001).map((x) => x.id);
  assert.ok(ward.includes("municipality-143") && !ward.includes("bdo-121") && !ward.includes("sdo-103"));
  assert.deepEqual(officesForLocality(99999), []);
  assert.equal(parseLocalityId("3001"), 3001);
  assert.equal(parseLocalityId(["3001"]), undefined);
  assert.equal(parseLocalityId("99999"), undefined);
});
test("office and service search uses role, locality and Bengali aliases", () => {
  assert.deepEqual(searchOffices("BDO Rampurhat I").map((x) => x.id), ["bdo-121"]);
  assert.deepEqual(searchOffices("বিডিও রামপুরহাট ২").map((x) => x.id), ["bdo-122"]);
  assert.equal(searchOffices("Dipannita")[0]?.id, "bdo-121");
  assert.equal(searchServices("জন্ম")[0]?.id, "birth-death");
  assert.equal(searchServices("ration")[0]?.id, "ration");
  assert.equal(publicServices.length, 10);
  assert.ok(publicServices.every((x) => x.url.startsWith("https://") && x.evidence.startsWith("https://")));
});
