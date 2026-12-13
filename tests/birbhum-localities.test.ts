import assert from "node:assert/strict";
import test from "node:test";
import { birbhumLocalities, searchBirbhumLocalities } from "../src/data/birbhum-localities";

test("Birbhum has unique locality IDs separate from the two representative pilot IDs", () => {
  assert.equal(birbhumLocalities.length, 28);
  assert.equal(new Set(birbhumLocalities.map((x) => x.id)).size, 28);
  assert.ok(birbhumLocalities.every((x) => x.id >= 100 && x.source.startsWith("https://birbhum.gov.in/")));
  assert.equal(birbhumLocalities.filter((x) => x.kind === "Subdivision").length, 3);
  assert.equal(birbhumLocalities.filter((x) => x.kind === "Development block").length, 19);
  assert.equal(birbhumLocalities.filter((x) => x.kind === "Municipality").length, 6);
});

test("locality search supports English, Bengali, Roman numerals and municipal office PIN", () => {
  assert.deepEqual(searchBirbhumLocalities("Rampurhat-II").map((x) => x.id), [122]);
  assert.deepEqual(searchBirbhumLocalities("রামপুরহাট ২").map((x) => x.id), [122]);
  assert.deepEqual(searchBirbhumLocalities("731224").map((x) => x.id), [143]);
  assert.ok(searchBirbhumLocalities("MD Bazar").some((x) => x.id === 113));
  assert.equal(searchBirbhumLocalities("unknown locality").length, 0);
  assert.equal(searchBirbhumLocalities("   ").length, 0);
});
