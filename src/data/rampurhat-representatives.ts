// Phase N.4.9C.3: Rampurhat representative DRAFTS.
// Every row was read from an official page on the retrieval date below and is imported as DRAFT only.
// Nothing here is verified or published until a Super Admin confirms the source, officeholder and exact locality.
// Absent officeholders (for example Kaluha GP, or BDOs whose block profile is blank) are deliberately NOT listed:
// the coverage report shows them as missing instead of guessing.
import { civicLocalities } from "./birbhum-deep-localities";
import { adminSource } from "./birbhum-government";

export const RAMPURHAT_BATCH = "n49c3-rampurhat-2026-12";
const retrieved = "2026-12-19";
const wardSource = "https://rampurhatmunicipality.in/councilors.html";
const gpUrl = (id: number) => "https://birbhumdprdo.in/gpprofile?a_id=" + id;
const blockUrl = (id: number) => "https://birbhumdprdo.in/blkprofile?a_id=" + id;
const undated = (latest: string) =>
  "The page shows no as-of date; latest dated item on it: " + latest + ". Panchayat elections were held in July 2023, so confirm the current officeholder with the body before verifying.";

export type RepresentativeDraft = {
  localityId: number; role: "Councillor" | "Pradhan" | "Sabhapati" | "BDO" | "SDO" | "MLA" | "MP" | "IC";
  seat: string; name: string; contact: string; source: string; checked: string;
  sourceTitle: string; sourceDated: string; stalenessNote: string; mappingNote: string; importBatch: string;
};
const base = { importBatch: RAMPURHAT_BATCH, mappingNote: "", sourceDated: "", stalenessNote: "" };

// ---- Rampurhat Municipality: 18 councillors (official municipal directory; mobile numbers as published) ----
const councillors: readonly (readonly [number, string, string])[] = [
  [1, "Astam Mondal", "8436349453"], [2, "Prokash Mondal", "9932211182"], [3, "Arnab Ganguly", "8250539352"],
  [4, "Tufani Mal", "9732171239 / 7029633677"], [5, "Minakshi Bhakat", "9153663787"], [6, "Suparana Saha", "9153061627"],
  [7, "Aswini Tewari", "9732085777"], [8, "Preyanath Shaw", "7001610397"], [9, "Subhendu Mondal", "7908520332"],
  [10, "Roshida Khatun", "9002512419"], [11, "Siraj Jimmy", "9434007996"], [12, "Subrata Mahara (Tutul)", "9932828076"],
  [13, "Baby Mondal", "8653640980"], [14, "Suddhodhan Banerjee", "9832528971"], [15, "Lakshman Mondal", "9732335940"],
  [16, "Nupur Aich", "9332458673"], [17, "Sanjib Mallick", "9832787029"], [18, "Soumen Bhakat", "9932964491"],
];
const wardDrafts: RepresentativeDraft[] = councillors.map(([ward, name, mobile]) => ({
  ...base, localityId: 2000 + ward, role: "Councillor", seat: "ward " + ward, name, contact: "Mobile " + mobile + " (as published)",
  source: wardSource, checked: retrieved, sourceTitle: "Rampurhat Municipality — councillors list",
  stalenessNote: "The directory carries no date, party or chairperson designation. Confirm against the municipality office before verifying.",
}));

// ---- Gram panchayat pradhans: [block locality id, GP name as in the locality index, profile a_id, pradhan, mobile, GP email, latest dated item] ----
const pradhans: readonly (readonly [number, string, number, string, string, string, string])[] = [
  [121, "AYAS", 108880, "Tumpa Let", "8972948972", "ayasgp@gmail.com", "03-03-2022"],
  [121, "BARSHAL", 108881, "Srabani Saha", "9609521818", "barshalgp@gmail.com", "25/03/2022"],
  [121, "BONHAT", 108882, "Aiji Khatun", "9735426790", "bonhatgrampanchayat@gmail.com", "2022 (drinking water work)"],
  [121, "DAKHALBATI", 108883, "Jharna Mal", "9647133526", "dakhalbatigp@gmail.com", "12-03-22"],
  [121, "KASTHOGORA", 108884, "Pinki Mondal", "7029247774", "prodhankasthagaragp@gmail.com", "25/11/2024 (tender notice)"],
  [121, "KHARUN", 108885, "Sumitra Let", "9907279785", "kharungp@gmail.com", "2023"],
  [121, "KUSUMBA", 108886, "Sahajadi Safeda Begum", "8926349394", "kusumbagp.007@gmail.com", "FY 2022-23"],
  [121, "MASHRA", 108887, "Dilip Kisku", "8617579910", "masharpanchayet@gmail.com", "09.09.2021"],
  [121, "NARAYANPUR", 108888, "Sukhendu Paul", "9800600998", "narayanpurgp1979@gmail.com", "30-08-2022"],
  [122, "BISHNUPUR", 108889, "Sadananda Saha", "9800623172", "bishnupur.ram2@gmail.com", "17/05/2022"],
  [122, "BUDHIGRAM", 108890, "Munkhusi Mal", "9732320551", "budhigram.ram2@gmail.com", "FY 2022-23"],
  [122, "DUNIGRAM", 108891, "Sarama Let", "9002674691", "dunigram.ram2@gmail.com", "30/07/2021"],
  [122, "HANSAN-I", 108892, "Bablu Kumar Das", "9734157676", "hansan1.ram2@gmail.com", "24/01/2022"],
  [122, "HANSAN-II", 108893, "Boby Mal", "6295128628", "hansan2.ram2@gmail.com", "FY 2022-23 (memo number only)"],
  [122, "MARGRAM-I", 108895, "Rashniara Khatun", "9732082585", "margram1.ram2@gmail.com", "none shown"],
  [122, "MARGRAM-II", 108896, "Aravinda Mandal", "6295767169", "margram2.ram2@gmail.com", "2024 (road work)"],
  [122, "SAHAPUR", 108897, "Sumona Chattarjee", "9434556086", "sahapur.ram2@gmail.com", "07-07-2022"],
];
function gpLocality(block: number, name: string) {
  const hit = civicLocalities.find((l) => l.kind === "Gram panchayat" && "parentId" in l && l.parentId === block && l.name === name);
  if (!hit) throw new Error("Unknown gram panchayat " + name + " in block " + block);
  return hit;
}
const pradhanDrafts: RepresentativeDraft[] = pradhans.map(([block, gp, aid, name, mobile, email, latest]) => ({
  ...base, localityId: gpLocality(block, gp).id, role: "Pradhan", seat: gp.toLowerCase() + " gram panchayat pradhan",
  name, contact: "Mobile " + mobile + " · " + email + " (as published)", source: gpUrl(aid), checked: retrieved,
  sourceTitle: "Birbhum DPRDO — " + gp + " gram panchayat profile", stalenessNote: undated(latest),
}));

// ---- Block offices (official DPRDO block profiles; blank fields are left out) ----
const blockDrafts: RepresentativeDraft[] = [
  { ...base, localityId: 121, role: "BDO", seat: "rampurhat i block", name: "Dipannita Barman", contact: "Mobile 7044042642 · bdo.rampurhat.one@gmail.com (as published)", source: blockUrl(2253), checked: retrieved,
    sourceTitle: "Birbhum DPRDO — Rampurhat-I block profile", stalenessNote: "BDO postings change with transfers; the profile has no as-of date (latest dated item 18-06-2021). Reconcile with the district Who's Who." },
  { ...base, localityId: 121, role: "Sabhapati", seat: "rampurhat i panchayat samiti", name: "Subhasis Karmakar", contact: "Mobile 6297308442 (as published)", source: blockUrl(2253), checked: retrieved,
    sourceTitle: "Birbhum DPRDO — Rampurhat-I block profile", stalenessNote: undated("22-08-2021") },
  { ...base, localityId: 122, role: "BDO", seat: "rampurhat ii block", name: "Rajib Podder", contact: "Mobile 7044042643 (as published)", source: blockUrl(2254), checked: retrieved,
    sourceTitle: "Birbhum DPRDO — Rampurhat-II block profile", stalenessNote: "BDO postings change with transfers; the profile has no as-of date (latest dated item 03-06-2022). Reconcile with the district Who's Who." },
  { ...base, localityId: 122, role: "Sabhapati", seat: "rampurhat ii panchayat samiti", name: "Chabi Let", contact: "Mobile 7797359763 (as published)", source: blockUrl(2254), checked: retrieved,
    sourceTitle: "Birbhum DPRDO — Rampurhat-II block profile", stalenessNote: undated("03-06-2022") },
  { ...base, localityId: 125, role: "Sabhapati", seat: "mayureswar i panchayat samiti", name: "Banani Roy", contact: "Mobile 6297373567 · mayureswar1.bdo@gmail.com (as published)", source: blockUrl(2255), checked: retrieved,
    sourceTitle: "Birbhum DPRDO — Mayureswar-I block profile", stalenessNote: undated("10-06-2022") },
  { ...base, localityId: 128, role: "Sabhapati", seat: "murarai ii panchayat samiti", name: "Abdul Haque", contact: "Mobile 6296113281 · bdomurarai2@gmail.com (as published)", source: blockUrl(2250), checked: retrieved,
    sourceTitle: "Birbhum DPRDO — Murarai-II block profile", stalenessNote: undated("28-06-2022") },
];

// ---- Subdivision officer: carried forward from the Phase D.4 snapshot of the district Who's Who ----
const sdoDraft: RepresentativeDraft = {
  ...base, localityId: 103, role: "SDO", seat: "rampurhat subdivision", name: "Rathod Ashwin Babusingh, IAS", contact: "sdmrph@gmail.com",
  source: adminSource, checked: "2026-12-14", sourceTitle: "Birbhum district website — Who's Who", sourceDated: "14 Aug 2026",
  stalenessNote: "Carried forward from the Phase D.4 snapshot (14 Dec 2026). The page could not be re-read in this phase; re-check before verifying.",
};

// ---- Electoral and police records. Attached to Rampurhat Municipality (143) ONLY as the reviewer's starting point. ----
const unmapped = "Constituency name and number come from an official source, but which wards, GPs or villages lie inside it was NOT established: " +
  "no official delimitation order was available. Confirm the municipality's membership against the Delimitation Order 2008 or the ECI/CEO West Bengal polling-station annexure before verifying. " +
  "Do not copy this record to any ward, GP or village.";
const electoralDrafts: RepresentativeDraft[] = [
  { ...base, localityId: 143, role: "MLA", seat: "ac 291 rampurhat", name: "Dhruba Saha", contact: "", checked: retrieved,
    source: "https://results.eci.gov.in/ResultAcGenMay2026/candidateswise-S25291.htm", sourceTitle: "ECI — AC 291 Rampurhat, May 2026 general election result", sourceDated: "May 2026",
    stalenessNote: "Result of the May 2026 general election; confirm there is no vacancy or by-election since.", mappingNote: unmapped },
  { ...base, localityId: 143, role: "MP", seat: "pc 42 birbhum", name: "Satabdi Roy", contact: "", checked: retrieved,
    source: "https://sansad.in/ls/members/biography/4506", sourceTitle: "Digital Sansad — Lok Sabha member profile",
    stalenessNote: "The profile is not dated here; confirm the current term and contact on sansad.in. The Birbhum district site lists an office address and number for this MP (https://birbhum.gov.in/?p=27775) but that page is undated.",
    mappingNote: unmapped.replace("Constituency name and number come", "Parliamentary constituency name and number come") },
];
const policeDrafts: RepresentativeDraft[] = [
  { ...base, localityId: 143, role: "IC", seat: "rampurhat police station", name: "Pulak Mondal", contact: "Station 9147888498 · icrampurhatps@policewb.gov.in", checked: retrieved,
    source: "https://birbhumpolice.wb.gov.in/ps-detail/14", sourceTitle: "Birbhum Police — Rampurhat Police Station",
    stalenessNote: "The station page shows no date; officer postings change with transfers.",
    mappingNote: "Station listing only. Police jurisdiction is not established for any ward, GP or village; confirm with the station before relying on it." },
];

export const rampurhatDrafts: readonly RepresentativeDraft[] = [
  ...wardDrafts, ...pradhanDrafts, ...blockDrafts, sdoDraft, ...electoralDrafts, ...policeDrafts,
];
