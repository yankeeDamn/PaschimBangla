import assert from "node:assert/strict";
import postal from "../src/data/postal-places.json";
import test from "node:test";
import { districtSeed } from "../src/data/districts";
import { officerDirectory, searchDistrictOfficers, searchPostalPlaces } from "../src/data/postal-directory";

test("Every district links to its official officer directory", () => {
  for (const district of districtSeed) {
    assert.equal(new URL(officerDirectory[district.name]).origin, new URL(district.official_portal_url).origin);
  }
});
test("Postal searches match exact PINs and district plus locality names", () => {
  assert.ok(searchPostalPlaces("722201").some((p) => p.name === "Akui" && p.district === "Bankura"));
  assert.ok(searchPostalPlaces("howrah jhinkra").some((p) => p.pin === "711401"));
  assert.deepEqual(searchPostalPlaces("72220"), []);
  assert.deepEqual(searchPostalPlaces(""), []);
});

test("Find district officers by name, office and district", () => {
  const results = searchDistrictOfficers("district magistrate bankura");
  assert.ok(results.some((r) => r.email === "dm-bank@nic.in"));
  assert.ok(searchDistrictOfficers("Aneesh Dasgupta").some((r) => r.district === "Bankura"));
  assert.deepEqual(searchDistrictOfficers(""), []);
});

test("Every district has sourced postal entries; every PIN and attribution is present", () => {
  assert.deepEqual(new Set(postal.map(g=>g.district)), new Set(districtSeed.map(d=>d.name)));
  for(const group of postal){
    assert.ok(group.places.length);
    assert.equal(new URL(group.source).protocol,"https:");
    for(const [office,pin] of group.places){
      assert.ok(office.trim().length);
      assert.match(pin,/^7\d{5}$/);
    }
  }
});
