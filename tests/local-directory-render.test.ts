import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LocalDirectory } from "../src/components/local-directory";
import { civicLocalities } from "../src/data/birbhum-deep-localities";
import type { Directory } from "../src/lib/directory";

const pub = (localityId: number, role: string, seat: string, name: string, extra: object = {}) => ({
  localityId, role, seat, name, contact: "", source: "https://birbhumdprdo.in/blkprofile?a_id=2253", checked: "2026-12-19",
  sourceTitle: "Official page", sourceDated: "", verifiedOn: "2026-12-20", mappingNote: "", ...extra,
});
const data = {
  districts: [{ id: 19, slug: "birbhum", name: "Birbhum" }], mlas: [], stations: [], jurisdictions: [], guides: [], state: null,
  publishedRepresentatives: [
    pub(121, "BDO", "rampurhat i block", "Test BDO"),
    pub(103, "SDO", "rampurhat subdivision", "Test SDO"),
    pub(143, "MLA", "ac 291 rampurhat", "Test MLA", { mappingNote: "Confirmed for the municipality only." }),
    pub(143, "IC", "rampurhat police station", "Test Officer"),
    pub(2001, "Councillor", "ward 1", "<script>alert(1)</script>"),
  ],
} as unknown as Directory;
const render = (area: number) => renderToStaticMarkup(createElement(LocalDirectory, { data, districtId: 19, initialArea: area }));
const kharun = civicLocalities.find((l) => l.kind === "Gram panchayat" && l.name === "KHARUN")!.id;

test("a gram panchayat shows inherited administrative offices and what is not yet published", () => {
  const html = render(kharun);
  assert.match(html, /Test BDO/); assert.match(html, /via Rampurhat I/);
  assert.match(html, /Test SDO/);
  assert.match(html, /Gram panchayat pradhan: no verified record yet/);
  assert.match(html, /Panchayat samiti sabhapati: no verified record yet/);
  assert.match(html, /not that the post is vacant/);
});
test("constituency and police records are never inherited by a ward or gram panchayat", () => {
  for (const id of [kharun, 2001]) {
    const html = render(id);
    assert.doesNotMatch(html, /Test MLA/); assert.doesNotMatch(html, /Test Officer/);
  }
});
test("the municipality shows its constituency and police records with their caveats", () => {
  const html = render(143);
  assert.match(html, /Test MLA/); assert.match(html, /Confirmed for the municipality only/);
  assert.match(html, /applies only to the locality this record is published for/);
  assert.match(html, /Station listing only/);
  assert.match(html, /MP: no verified record yet/);
});
test("record text is escaped and the verification date is shown", () => {
  const html = render(2001);
  assert.doesNotMatch(html, /<script>alert/); assert.match(html, /&lt;script&gt;/);
  assert.match(html, /Verified 2026-12-20/);
});
