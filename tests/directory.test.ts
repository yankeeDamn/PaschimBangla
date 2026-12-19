import assert from "node:assert/strict";
import test from "node:test";
import { districtSeed } from "../src/data/districts";
import boundaries from "../src/data/west-bengal.geo.json";
import assembly from "../src/data/assembly.json";
import { indiaToday, isDue } from "../src/lib/model";
import { previewRows, parseFile } from "../src/lib/imports";
import { schemas } from "../src/lib/forms";
import type { Directory } from "../src/lib/directory";
const district = {
  ...districtSeed.find((d) => d.slug === "birbhum")!,
  id: 19,
  dm_name: null,
  dm_phone: null,
  dm_email: null,
  updated_at: "2026-06-01",
};
const unit = {
  id: 45,
  district_id: 19,
  jurisdiction_name: "Birbhum Police District",
  head_designation: "Superintendent of Police (SP)",
  officer_name: null,
  control_room_phone: null,
  official_email: null,
  updated_at: "2026-06-01",
};
const station = {
  id: 30,
  district_id: 19,
  jurisdiction_id: 45,
  station_name: "Rampurhat",
  officer_in_charge: "Existing",
  pin_codes: "731224",
  mobile: null,
  landline: null,
  address: "Office, Rampurhat",
  latitude: null,
  longitude: null,
};
const dir: Directory = {
  publishedRepresentatives: [],
  districts: [district],
  jurisdictions: [unit],
  stations: [station],
  state: null,
  mlas: [],
  guides: [],
};
test("the 23 unique keys cover every bundled Polygon and MultiPolygon", () => {
  assert.equal(districtSeed.length, 23);
  assert.deepEqual(
    new Set(districtSeed.map((d) => d.geojson_key)),
    new Set(boundaries.features.map((f) => f.properties.district)),
  );
  assert.equal(assembly.length, 31);
  assert.equal(new Set(assembly.map((d) => d.constituency_no)).size, 31);
});
test("follow-ups switch on the Kolkata calendar boundary and resolved cases stay clear", () => {
  const today = indiaToday(new Date("2026-12-12T18:30:00Z"));
  assert.equal(today, "2026-12-13");
  assert.ok(isDue({ status: "SUBMITTED", next_followup_date: today }, today));
  assert.equal(isDue({ status: "RESOLVED", next_followup_date: today }, today), false);
});
test("CSV updates preserve omitted fields, quoted commas and leading BOM", () => {
  const file =
    '\uFEFFdistrict_slug,jurisdiction_name,station_name,officer_in_charge\nbirbhum,Birbhum Police District,Rampurhat,"Officer, Acting"';
  const [r] = previewRows("stations", parseFile("csv", file), dir);
  assert.equal(r.action, "Update");
  assert.equal(r.id, 30);
  assert.equal(r.values.pin_codes, "731224");
  assert.equal(r.values.officer_in_charge, "Officer, Acting");
});
test("unknown parents, duplicate keys and duplicate CSV headers get a validation error", () => {
  const key = {
    district_slug: "birbhum",
    jurisdiction_name: unit.jurisdiction_name,
    station_name: "Rampurhat",
  };
  assert.equal(previewRows("stations", [key, key], dir)[1].action, "Error");
  assert.equal(
    previewRows("stations", [{ ...key, district_slug: "unknown" }], dir)[0].action,
    "Error",
  );
  assert.throws(() => parseFile("csv", "station_name,station_name\nA,B"));
});
test("guide steps require distinct numbers and safe official link protocols", () => {
  const step = {
    step_no: 1,
    title: "Record",
    description: "Save the reference.",
    official_link: "https://wb.gov.in/",
  };
  const guide = {
    category: "RTI Status Check",
    title: "Status",
    steps: [step, step],
    required_documents: [],
    timeline: "",
  };
  assert.equal(schemas.guides.safeParse(guide).success, false);
  assert.equal(
    schemas.guides.safeParse({
      ...guide,
      steps: [{ ...step, official_link: "data:text/plain,help" }],
    }).success,
    false,
  );
});
