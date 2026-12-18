import { createHash } from "node:crypto";
import { expansionUnits } from "@/data/statewide-police";
import kolkata from "@/data/kolkata-police.json";
import postal from "@/data/postal-places.json";
import officers from "@/data/district-officer-contacts.json";
import { officerDirectory } from "@/data/postal-directory";
import { administrationContact } from "@/data/administration";
import { governmentOffices } from "@/data/birbhum-government";
import {
  birbhumPoliceStations,
  policeDirectorySource,
} from "@/data/birbhum-police";
export const records = [
  ...governmentOffices.map((o) => ({
    title: o.role + " · " + o.area,
    detail: o.name || "Officer name requires verification",
    source: o.source,
    record: o,
  })),
  ...birbhumPoliceStations.map((s) => ({
    title: s.name,
    detail: [s.phone, s.email].filter(Boolean).join(" · "),
    source: policeDirectorySource,
    record: s,
  })),
  ...expansionUnits.flatMap(unit => unit.stations.map(([name, phone]) => ({
    title: name + " · " + unit.name, detail: phone || "", source: unit.url, record: [unit.slug, name, phone],
  }))),
  ...kolkata.map(station => ({
    title: station.name + " · Kolkata Police", detail: [station.phone, station.email].filter(Boolean).join(" · "),
    source: "https://kolkatapolice.gov.in/units/", record: station,
  })),
  ...postal.flatMap(group => group.places.map(([name, pin]) => ({
    title: name + " · " + group.district, detail: pin, source: group.source, record: [name, pin, group.district],
  }))),
  ...officers.map(o => ({ title: o.office + " · " + o.district, detail: o.person + " · " + o.email, source: officerDirectory[o.district], record: o })),
  ...Object.entries(officerDirectory).map(([district, source]) => ({
    title: "District administration · " + district, detail: administrationContact(district), source, record: [district, administrationContact(district)],
  })),
].map((r) => ({
  ...r,
  key:
    "directory/" + createHash("sha256").update(JSON.stringify(r)).digest("hex"),
}));

export const verified = "DIRECTORY_SOURCE_VERIFIED";
export const revision = "DIRECTORY_NEEDS_REVISION";
export const reasons = {
  DIRECTORY_REPORT_CONTACT: "Incorrect contact",
  DIRECTORY_REPORT_LOCATION: "Incorrect location or PIN",
  DIRECTORY_REPORT_POSTING: "Office or officer changed",
  DIRECTORY_REPORT_SOURCE: "Source unavailable",
} as const;
export const events = [verified, revision, ...Object.keys(reasons)];
export function reviewState(event?: string, date?: Date, now = Date.now()) {
  if (!event || !date) return "Awaiting review";
  if (event === revision) return "Needs revision";
  if (event !== verified) return "Correction requested";
  return now - date.getTime() >= 30 * 86400000 ? "Review due" : "Verified";
}
