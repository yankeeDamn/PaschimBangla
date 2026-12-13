import { civicLocalities, localityPath, type CivicLocality } from "./birbhum-deep-localities";

export const representativesChecked = "14 Dec 2026";
export const delimitationSource = "https://www.writinglaw.com/wp-content/uploads/2019/10/Delimitation-of-Parliamentary-Constituencies-Order-2008.pdf#page=538";
export const constituencySource = "https://birbhum.gov.in/constituencies/";
export const electionSource = "https://results.eci.gov.in/";
export const mpDirectory = [
  { number: 41, constituency: "Bolpur (SC)", name: "Asit Kumar Mal", email: "asit.mal@mpls.sansad.in", source: "https://sansad.in/ls/members/biography/5040" },
  { number: 42, constituency: "Birbhum", name: "Satabdi Roy", email: "satabdi.roy@mpls.sansad.in", source: "https://sansad.in/ls/members/biography/4506" },
] as const;
export type LocalRepresentative = { localityId: number; name: string; role: "Ward councillor" | "Gram panchayat pradhan"; source: string; officeEmail?: string };
const wardNames = ["Astam Mondal","Prokash Mondal","Arnab Ganguly","Tufani Mal","Minakshi Bhakat","Suparana Saha","Aswini Tewari","Preyanath Shaw","Subhendu Mondal","Roshida Khatun","Siraj Jimmy","Subrata Mahara (Tutul)","Baby Mondal","Suddhodhan Banerjee","Lakshman Mondal","Nupur Aich","Sanjib Mallick","Soumen Bhakat"];
const gpNames = ["Tumpa Let","Srabani Saha","Aiji Khatun","Jharna Mal","Pinki Mondal","Sumitra Let","Sahajadi Safeda Begum","Dilip Kisku","Sukhendu Paul"];
export const localRepresentatives: readonly LocalRepresentative[] = [
  ...wardNames.map((name, i): LocalRepresentative => ({
    localityId: 2001 + i, name, role: "Ward councillor",
    source: "https://rampurhatmunicipality.in/councilors.html", officeEmail: "rampurhat.mun@gmail.com",
  })),
  ...gpNames.map((name, i): LocalRepresentative => ({
    localityId: 1125 + i, name, role: "Gram panchayat pradhan",
    source: "https://birbhumdprdo.in/gpprofile?a_id=" + (108880 + i),
    ...(i === 6 ? { officeEmail: "kusumbagp.007@gmail.com" } : i === 5 ? { officeEmail: "kharungp@gmail.com" } : i === 0 ? { officeEmail: "ayasgp@gmail.com" } : {}),
  })),
];
const byLocality = new Map(localRepresentatives.map((x) => [x.localityId, x]));
// Whole units explicitly named in the 2008 order (historical boundaries as of 15 Feb 2004).
const wholeUnits: Record<number, number> = {
  115: 284, 141: 284, 110: 285, 114: 285, 145: 285,
  118: 286, 140: 286, 119: 287, 120: 288, 111: 289, 144: 289,
  125: 290, 126: 290, 121: 291, 143: 291, 122: 292, 124: 292,
  123: 293, 127: 294,
};
// Split blocks: only specifically listed GP records get a match. Never assign the entire block.
const splitUnits: Record<number, number> = {
  1010:284, 1013:284, 1014:284, 1015:284, 1016:284, 1017:284,
  1011:285, 1012:285, 1018:285, 1019:285,
  1004:286, 1005:286, 1007:286,
  1001:287, 1002:287, 1003:287, 1006:287, 1008:287, 1009:287,
  1143:288, 1144:288, 1146:288, 1152:288, 1153:288, 1154:288,
  1145:289, 1147:289, 1148:289, 1149:289, 1150:289, 1151:289,
  1066:289, 1068:289, 1069:289, 1070:289, 1074:289, 1075:289,
  1067:291, 1071:291, 1072:291, 1073:291, 1076:291, 1077:291,
  1087:293, 1088:293, 1093:293,
  1085:294, 1086:294, 1089:294, 1090:294, 1091:294, 1092:294,
};
const pcByAssembly: Record<number, 41 | 42> = {
  284:42,285:42,286:41,287:41,288:41,289:42,290:41,291:42,292:42,293:42,294:42,
};
export function representativeMapping(locality: CivicLocality) {
  const path = localityPath(locality);
  const local = byLocality.get(locality.id) ??
    (locality.kind === "Village" ? byLocality.get(locality.parentId) : undefined);
  const assembly = [...path].reverse().map((entry) => splitUnits[entry.id] ?? wholeUnits[entry.id]).find((number) => number !== undefined);
  const mp = mpDirectory.find((entry) => entry.number === (assembly === undefined ? undefined : pcByAssembly[assembly]));
  return { local, assembly, mp };
}
export function searchLocalRepresentatives(query: string) {
  const q = query.normalize("NFC").trim().toLowerCase();
  if (!q) return [];
  return localRepresentatives.flatMap((rep) => {
    if (!rep.name.toLowerCase().includes(q)) return [];
    const locality = civicLocalities.find((entry) => entry.id === rep.localityId);
    return locality ? [{ rep, locality }] : [];
  });
}
