import { birbhumLocalities, subdivisionSource, municipalitySource } from "./birbhum-localities";
import { civicLocalities, localityPath } from "./birbhum-deep-localities";

export const adminSource = "https://birbhum.gov.in/whos-who/";
export const blockSource = "https://birbhumdprdo.in/block";
export const bskSource = "https://bsk.wb.gov.in/faq";
export const sourceAccessed = "14 Dec 2026";
export type GovernmentOffice = {
  id: string;
  role: string;
  area: string;
  localityId?: number;
  name?: string;
  email?: string;
  address?: string;
  source: string;
  sourceDate?: string;
  aliases?: string[];
};
const districtOffices: GovernmentOffice[] = [
  { id: "dm", role: "District Magistrate (DM)", area: "Birbhum", name: "Dhaval Jain, IAS", email: "dm-bir@nic.in", address: "Prashasan Bhavan, Suri, Birbhum", source: adminSource, sourceDate: "14 Aug 2026", aliases: ["জেলাশাসক"] },
  { id: "adm-land", role: "Additional District Magistrate (Land Reforms) and DL & LRO", area: "Birbhum", name: "Shubham Aggarwal, IAS", email: "dllro-bir@birbhum.gov.in", address: "ADM and DL & LRO office, Suri", source: adminSource, sourceDate: "14 Aug 2026", aliases: ["ভূমি", "land records"] },
  { id: "adm-general", role: "Additional District Magistrate (General)", area: "Birbhum", name: "Kaushik Chattopadhyay, WBCS (Exe)", email: "admg-bir@nic.in", address: "Prashasan Bhavan, Suri, Birbhum", source: adminSource, sourceDate: "14 Aug 2026" },
  { id: "adm-zp", role: "Additional District Magistrate (Zilla Parishad)", area: "Birbhum", name: "Prasenjit Ghosh, WBCS (Exe)", email: "aeozp-bir@nic.in", address: "Zilla Parishad Bhavan, Suri", source: adminSource, sourceDate: "14 Aug 2026" },
  { id: "adm-development", role: "Additional District Magistrate (Development)", area: "Birbhum", name: "Bulbul Bakchi, WBCS (Exe)", email: "admd-bir@nic.in", address: "Prashasan Bhavan, Suri, Birbhum", source: adminSource, sourceDate: "14 Aug 2026" },
  { id: "sdo-101", role: "Sub-Divisional Officer (SDO)", area: "Suri Sadar", localityId: 101, name: "Debdulal Biswas, WBCS (Exe)", email: "sdo.suri@gmail.com", address: "Prashasan Bhavan, Suri, Birbhum", source: adminSource, sourceDate: "14 Aug 2026", aliases: ["সিউড়ি", "মহকুমা শাসক"] },
  { id: "sdo-102", role: "Sub-Divisional Officer (SDO)", area: "Bolpur", localityId: 102, name: "Nirmita Saha, WBCS (Exe)", email: "sdoblp@gmail.com", source: adminSource, sourceDate: "14 Aug 2026", aliases: ["বোলপুর", "মহকুমা শাসক"] },
  { id: "sdo-103", role: "Sub-Divisional Officer (SDO)", area: "Rampurhat", localityId: 103, name: "Rathod Ashwin Babusingh, IAS", email: "sdmrph@gmail.com", source: adminSource, sourceDate: "14 Aug 2026", aliases: ["রামপুরহাট", "মহকুমা শাসক"] },
];
const blockDetails: Record<number, Partial<GovernmentOffice>> = {
  121: { name: "Dipannita Barman", email: "bdo.rampurhat.one@gmail.com", address: "Sundipur More, Rampurhat, Birbhum 731224", source: "https://birbhumdprdo.in/blkprofile?a_id=2253" },
  122: { name: "Rajib Podder", email: "bdorampurhat2@gmail.com", address: "Margram, Birbhum", source: "https://www.birbhumdprdo.in/blkprofile?a_id=2254" },
};
const blockOffices: GovernmentOffice[] = birbhumLocalities.filter((x) => x.kind === "Development block").map((x) => ({
  id: "bdo-" + x.id, role: "Block Development Officer (BDO)", area: x.name, localityId: x.id, source: blockSource,
  aliases: [...x.aliases, "বিডিও", "ব্লক উন্নয়ন আধিকারিক"], ...blockDetails[x.id],
}));
const municipalityDetails: Record<number, { email: string; address: string }> = {
  140: { email: "municipalitybolpur@gmail.com", address: "26/27 Nanoor Chandidas Road, Bolpur, Birbhum 731204" },
  141: { email: "dubrajpurmunicipality@gmail.com", address: "Pahareswar Road, Dubrajpur, Birbhum 731123" },
  142: { email: "nalhatimunicipality@rediffmail.com", address: "Nalhati, Birbhum 731243" },
  143: { email: "rampurhat.mun@gmail.com", address: "153L Gandhi Park Road, Rampurhat, Birbhum 731224" },
  144: { email: "sntmunicipality@gmail.com", address: "Ward 11, Sainthia, Birbhum 731234" },
  145: { email: "surimunicipality@gmail.com", address: "Suri, Birbhum 731101" },
};
const municipalOffices: GovernmentOffice[] = birbhumLocalities.filter((x) => x.kind === "Municipality").map((x) => ({
  id: "municipality-" + x.id, role: "Municipal office", area: x.name, localityId: x.id, source: municipalitySource, sourceDate: "11 Dec 2026",
  aliases: [...x.aliases, "municipality", "পৌরসভা"], ...municipalityDetails[x.id],
}));
export const governmentOffices: readonly GovernmentOffice[] = [...districtOffices, ...blockOffices, ...municipalOffices];

export function parseLocalityId(raw: unknown): number | undefined {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) return undefined;
  const id = Number(raw);
  return civicLocalities.some((x) => x.id === id) ? id : undefined;
}
export function officesForLocality(id?: number): GovernmentOffice[] {
  if (id === undefined) return [...governmentOffices];
  const locality = civicLocalities.find((x) => x.id === id);
  if (!locality) return [];
  const ancestors = new Set(localityPath(locality).map((x) => x.id));
  return governmentOffices.filter((x) => x.localityId === undefined || ancestors.has(x.localityId));
}
function normalize(s: string) {
  return s.normalize("NFC").toLowerCase()
    .replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)))
    .replace(/[-–—]/g, " ").replace(/\bii\b/g, "2").replace(/\bi\b/g, "1")
    .replace(/\s+/g, " ").trim();
}
export function searchOffices(query: string, localityId?: number) {
  const tokens = normalize(query).split(" ").filter(Boolean);
  return officesForLocality(localityId).filter((office) => {
    const value = normalize([office.role, office.area, office.name, office.address, ...(office.aliases ?? [])].filter(Boolean).join(" ")).replace(/[()]/g," ");
    return tokens.every((token) => /^\d+$/.test(token) ? value.split(" ").includes(token) : value.includes(token));
  });
}
export type PublicService = { id: string; title: string; bengali: string; guidance: string; url: string; evidence: string; aliases: string[] };
export const publicServices: readonly PublicService[] = [
  { id: "bsk", title: "Bangla Sahayata Kendra", bengali: "বাংলা সহায়তা কেন্দ্র", guidance: "Find a nearby assisted-service centre. BSK does not charge a service fee; statutory fees or bills may still apply. Ask for a receipt.", url: "https://bsk.wb.gov.in/findbsk", evidence: bskSource, aliases: ["bsk", "help centre"] },
  { id: "edistrict", title: "eDistrict services", bengali: "ই-ডিস্ট্রিক্ট পরিষেবা", guidance: "Find the current certificate or public service and follow the official portal's application instructions.", url: "https://edistrict.wb.gov.in/", evidence: "https://birbhum.gov.in/degs-it-section/", aliases: ["certificate", "apply online"] },
  { id: "income", title: "Income certificate", bengali: "আয়ের শংসাপত্র", guidance: "Search for the income certificate service at BSK or eDistrict. Confirm the issuing authority, documents and fees for your case.", url: "https://bsk.wb.gov.in/services", evidence: bskSource, aliases: ["income", "আয়"] },
  { id: "caste", title: "Caste certificate", bengali: "জাতিগত শংসাপত্র", guidance: "Use the district's service page for the official application route. Check eligibility and supporting documents.", url: "https://birbhum.gov.in/service/caste-certificate/", evidence: "https://birbhum.gov.in/backward-classes-welfare-department/", aliases: ["sc st obc", "জাতি"] },
  { id: "land", title: "Land records and mutation", bengali: "জমির রেকর্ড ও নামজারি", guidance: "Use Banglarbhumi for land records and relevant online services. Confirm your mouza, plot and khatian with the land office.", url: "https://banglarbhumi.gov.in/", evidence: "https://informatics.nic.in/files/websites/jan-2024/west-bengal.php", aliases: ["khatian", "plot", "porcha", "জমি", "পরচা"] },
  { id: "birth-death", title: "Birth and death certificates", bengali: "জন্ম ও মৃত্যু শংসাপত্র", guidance: "Use the state registration portal to apply, track, download or correct a certificate. Follow the registrar's requirements.", url: "https://janma-mrityutathya.wb.gov.in/", evidence: "https://janma-mrityutathya.wb.gov.in/", aliases: ["birth", "death", "জন্ম", "মৃত্যু"] },
  { id: "ration", title: "Digital ration card", bengali: "ডিজিটাল রেশন কার্ড", guidance: "Use the Food and Supplies Department portal or ask BSK for the relevant ration-card service.", url: "https://wbfss.wb.gov.in/food/", evidence: bskSource, aliases: ["ration", "food", "রেশন"] },
  { id: "health", title: "Swasthya Sathi", bengali: "স্বাস্থ্য সাথী", guidance: "Ask BSK for enrolment or the available health-card service and current eligibility.", url: "https://bsk.wb.gov.in/services", evidence: bskSource, aliases: ["health card", "swasthya"] },
  { id: "welfare", title: "Welfare and scholarship schemes", bengali: "কল্যাণ প্রকল্প ও বৃত্তি", guidance: "Check the current scheme list and eligibility at BSK before applying, including education and welfare support.", url: "https://bsk.wb.gov.in/scheme_bsk/", evidence: bskSource, aliases: ["kanyashree", "aikyashree", "scheme", "কন্যাশ্রী"] },
  { id: "rti", title: "Right to Information (RTI)", bengali: "তথ্যের অধিকার", guidance: "Use the state RTI portal for participating authorities. Keep the application reference; check the receiving authority and applicable procedure.", url: "https://rtionline.wb.gov.in/aspx/index.aspx", evidence: "https://birbhum.gov.in/", aliases: ["rti", "তথ্য"] },
];
export function searchServices(query: string) {
  const tokens = normalize(query).split(" ").filter(Boolean);
  return publicServices.filter((s) => {
    const value = normalize([s.title, s.bengali, ...s.aliases].join(" "));
    return tokens.every((token) => value.includes(token));
  });
}
