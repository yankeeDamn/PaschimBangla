import assert from "node:assert/strict";
import test from "node:test";
import { civicLocalities, deepLocalities } from "../src/data/birbhum-deep-localities";
import { localRepresentatives, representativeMapping, searchLocalRepresentatives } from "../src/data/birbhum-representatives";
const entry = (id: number) => civicLocalities.find((x) => x.id === id)!;
test("18 wards and nine Rampurhat-I pradhans have unique source-linked entries", () => {
  assert.equal(localRepresentatives.length, 27);
  assert.equal(new Set(localRepresentatives.map((x) => x.localityId)).size, 27);
  for (const rep of localRepresentatives) {
    assert.equal(representativeMapping(entry(rep.localityId)).local?.name, rep.name);
    assert.ok(rep.source.startsWith("https://"));
  }
  assert.equal(representativeMapping(entry(2012)).local?.name, "Subrata Mahara (Tutul)");
  assert.equal(representativeMapping(entry(3001)).local?.name, "Sahajadi Safeda Begum");
  assert.equal(searchLocalRepresentatives("Prokash Mondal")[0]?.locality.id, 2002);
  assert.equal(searchLocalRepresentatives("").length, 0);
});
test("historical assembly references cover indexed GPs without guessing whole split blocks", () => {
  for (const gp of deepLocalities.filter((x) => x.kind === "Gram panchayat"))
    assert.ok(representativeMapping(gp).assembly, gp.name);
  for (const id of [112,113,116,117,128,101,102,103,142])
    assert.equal(representativeMapping(entry(id)).assembly, undefined);
  assert.equal(representativeMapping(entry(1067)).assembly, 291);
  assert.equal(representativeMapping(entry(1066)).assembly, 289);
  assert.equal(representativeMapping(entry(1001)).assembly, 287);
  assert.equal(representativeMapping(entry(1004)).assembly, 286);
  assert.equal(representativeMapping(entry(3003)).assembly, 291);
  assert.equal(representativeMapping(entry(125)).mp?.number, 41);
  assert.equal(representativeMapping(entry(2001)).mp?.number, 42);
  assert.equal(representativeMapping(entry(1143)).mp?.number, 41);
  assert.equal(representativeMapping(entry(1145)).mp?.number, 42);
});
