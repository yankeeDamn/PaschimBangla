import test from "node:test";
import assert from "node:assert/strict";
import { birbhumPoliceStations, birbhumAdditionalStationSeed, matchesPoliceStation, policeContact } from "../src/data/birbhum-police";
import { stationSeed } from "../src/data/starter";
test("all 28 listed Birbhum station contacts are distinct and seedable without overwriting the three existing entries", () => {
  assert.equal(birbhumPoliceStations.length, 28);
  assert.equal(new Set(birbhumPoliceStations.map((s) => s.name)).size, 28);
  assert.equal(birbhumAdditionalStationSeed.length, 25);
  assert.equal(stationSeed.filter((s) => s.slug === "birbhum").length, 28);
  assert.ok(birbhumPoliceStations.every((s) => /^\d{10}$/.test(s.phone) && s.email.includes("@")));
  assert.ok(birbhumAdditionalStationSeed.every((s) => s.latitude === null && s.longitude === null && s.officer_in_charge === null));
  assert.equal(policeContact("Suri Women")?.kind, "Women police station");
});
test("police search uses local aliases, Bengali digits and maintained officer names, scoped to Birbhum", () => {
  assert.ok(matchesPoliceStation("Md Bazar", null, null, "Mohammad Bazar", true));
  assert.ok(matchesPoliceStation("Rampurhat", "731224", null, "৭৩১২২৪", true));
  assert.ok(matchesPoliceStation("Rampurhat", null, "Example Officer", "Example Officer"));
  assert.ok(matchesPoliceStation("Rampurhat", null, null, "রামপুরহাট", true));
  assert.ok(!matchesPoliceStation("Md Bazar", null, null, "Mohammad Bazar", false));
});
