// Snapshot of publicly listed station office contacts, not personal officer contacts.
export const policeDirectorySource = "https://birbhumpolice.wb.gov.in/PoliceStations";
export const policeSourceDate = "1 Jun 2026";
export const policeSourceAccessed = "14 Dec 2026";
export const controlRoomSource = "https://birbhumpolice.wb.gov.in/PoliceControlRoom";
export const seniorOfficeSource = "https://birbhumpolice.wb.gov.in/ImportantTelephoneNumbers";
export const organisationSource = "https://birbhumpolice.wb.gov.in/Organisation-Structure";
export const grievanceSource = "https://birbhumpolice.wb.gov.in/PublicGrievanceCell";
export const firSearchSource = "https://birbhumpolice.wb.gov.in/fir-search";
export const controlRoomPhones = ["03462-255523", "9147888523"] as const;
export const spOfficePhone = "03462-255353";
export const spOfficeEmail = "spbirbhum@policewb.gov.in";
const entries: readonly (readonly [string,string,string,string,string,string])[] = [
  ["Suri","9147888496","icsurips@policewb.gov.in","731101","Suri","সিউড়ি"],
  ["Suri Women","9147888499","icwomenps@policewb.gov.in","","","মহিলা সিউড়ি"],
  ["Cyber Crime","9147888526","cyberpsbirbhum@gmail.com","","","সাইবার"],
  ["Dubrajpur","9147888504","ocdubrajpurps@policewb.gov.in","","","দুবরাজপুর"],
  ["Khayrasole","9147888506","ockhairsoleps@policewb.gov.in","","","Khoyrasole Khairasol খয়রাশোল"],
  ["Kankartala","9147888510","ockankarps@policewb.gov.in","","","কাঁকরতলা"],
  ["Rajnagar","9147888505","ocrajnagarps@policewb.gov.in","","","রাজনগর"],
  ["Chandrapur","9147888516","occhandraps@policewb.gov.in","","","চন্দ্রপুর"],
  ["Lokepur","9147888515","oclokepurps@policewb.gov.in","","","লোকপুর"],
  ["Sadaipur","9147888501","ocsadaipurps@policewb.gov.in","731134","Bakreswar","সদাইপুর"],
  ["Md Bazar","9147888503","ocmdbazarps@policewb.gov.in","731127","Mohammad Bazar","Mohammad Bazar Mohammed Bazar মহম্মদবাজার"],
  ["Sainthia","9147888500","ocsainthiaps@policewb.gov.in","","","সাঁইথিয়া"],
  ["Bolpur","9147888497","icbolpurps@policewb.gov.in","731204","Bolpur","বোলপুর"],
  ["Rampurhat","9147888498","icrampurhatps@policewb.gov.in","731224","Rampurhat","রামপুরহাট"],
  ["Santiniketan","9147888517","santiniketanps@gmail.com","","","Shantiniketan শান্তিনিকেতন"],
  ["Panrui","9147888513","ocpanruips@policewb.gov.in","731121","Panrui","পাঁড়ুই"],
  ["Illambazar","9147888502","ocillambazarps@gmail.com","731214","Illambazar","Ilambazar ইলামবাজার"],
  ["Bolpur Women","9147888524","ocwomenpsbolpur@gmail.com","","","মহিলা বোলপুর"],
  ["Mallarpur","9147888525","ocmallarpurps@gmail.com","","","মল্লারপুর"],
  ["Tarapith","9147888518","octarapithps@gmail.com","","","তারাপীঠ"],
  ["Margram","9147888511","ocmargramps@gmail.com","731217","Margram","মাড়গ্রাম"],
  ["Mayureswar","9147888512","ocmayurps@policewb.gov.in","731218","Mayureswar","Mayureshwar ময়ূরেশ্বর"],
  ["Nanoor","9147888507","ocnanoorps@policewb.gov.in","731301","Chandidas Nanoor","Nanur নানুর"],
  ["Labpur","9147888508","oclavpurps@policewb.gov.in","731303","Labpur","Labhpur লাভপুর"],
  ["Kirnahar","9147888529","ockirnaharps@gmail.com","","","কীর্ণাহার"],
  ["Murarai","9147888514","ocmuraraips@policewb.gov.in","","","মুরারই"],
  ["Paikar","9147890252","ocpaikarps@gmail.com","","","পাইকর"],
  ["Nalhati","9147888509","ocnalhatips@policewb.gov.in","","","নলহাটি"],
];
export const birbhumPoliceStations = entries.map(([name, phone, email, pin, address, aliases]) => ({
  name, phone, email, pin: pin || null, address: address || null, aliases,
  kind: name.includes("Women") ? "Women police station" : name === "Cyber Crime" ? "Cybercrime police station" : "Police station",
}));
export function policeContact(name: string) {
  return birbhumPoliceStations.find((s) => s.name.toLowerCase() === name.trim().toLowerCase());
}
function normalize(s: string) {
  return s.normalize("NFC").toLowerCase().replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/\s+/g," ").trim();
}
export function matchesPoliceStation(name: string, pin: string | null, officer: string | null, query: string, includeBirbhumAliases = false) {
  const info = includeBirbhumAliases ? policeContact(name) : undefined;
  const value = normalize([name, pin, officer, info?.aliases, info?.kind].filter(Boolean).join(" "));
  return normalize(query).split(" ").every((token) => value.includes(token));
}
// Seed only missing stations; existing records and admin edits are never overwritten.
export const birbhumAdditionalStationSeed = birbhumPoliceStations
  .filter((s) => !["Suri", "Bolpur", "Rampurhat"].includes(s.name))
  .map((s) => ({
    slug: "birbhum", station_name: s.name, officer_in_charge: null,
    pin_codes: s.pin, landline: null, mobile: s.phone,
    address: s.address, latitude: null, longitude: null,
  }));
