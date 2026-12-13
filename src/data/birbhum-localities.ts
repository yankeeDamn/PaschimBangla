// Administrative geography only: do not infer electoral or police boundaries from these records.
export const subdivisionSource = "https://birbhum.gov.in/sub-divisions-and-blocks/";
export const municipalitySource = "https://birbhum.gov.in/public-utility-category/municipality/";
export const sourceChecked = "14 Dec 2026";

export type Locality = {
  id: number;
  name: string;
  kind: "Subdivision" | "Development block" | "Municipality";
  subdivision?: string;
  aliases: string[];
  pin?: string;
  source: string;
};

function block(id: number, name: string, subdivision: string, ...aliases: string[]): Locality {
  return { id, name, kind: "Development block", subdivision, aliases, source: subdivisionSource };
}

function municipality(id: number, name: string, pin: string, ...aliases: string[]): Locality {
  return { id, name, kind: "Municipality", pin, aliases, source: municipalitySource };
}

export const birbhumLocalities: readonly Locality[] = [
  { id: 101, name: "Suri Sadar", kind: "Subdivision", aliases: ["Siuri", "সিউড়ি সদর"], source: subdivisionSource },
  { id: 102, name: "Bolpur", kind: "Subdivision", aliases: ["বোলপুর"], source: subdivisionSource },
  { id: 103, name: "Rampurhat", kind: "Subdivision", aliases: ["রামপুরহাট"], source: subdivisionSource },
  block(110, "Suri I", "Suri Sadar", "Siuri 1", "সিউড়ি ১"),
  block(111, "Suri II", "Suri Sadar", "Siuri 2", "সিউড়ি ২"),
  block(112, "Sainthia", "Suri Sadar", "সাঁইথিয়া"),
  block(113, "Mohammad Bazar", "Suri Sadar", "MD Bazar", "Mohammed Bazar", "মহম্মদবাজার"),
  block(114, "Rajnagar", "Suri Sadar", "রাজনগর"),
  block(115, "Khoyrasole", "Suri Sadar", "Khoyrasol", "Khairasol", "খয়রাশোল"),
  block(116, "Dubrajpur", "Suri Sadar", "দুবরাজপুর"),
  block(117, "Bolpur-Sriniketan", "Bolpur", "বোলপুর শ্রীনিকেতন"),
  block(118, "Illambazar", "Bolpur", "Ilambazar", "ইলামবাজার"),
  block(119, "Nanoor", "Bolpur", "Nanur", "নানুর"),
  block(120, "Labpur", "Bolpur", "লাভপুর"),
  block(121, "Rampurhat I", "Rampurhat", "রামপুরহাট ১"),
  block(122, "Rampurhat II", "Rampurhat", "রামপুরহাট ২"),
  block(123, "Nalhati I", "Rampurhat", "নলহাটি ১"),
  block(124, "Nalhati II", "Rampurhat", "নলহাটি ২"),
  block(125, "Mayureswar I", "Rampurhat", "Mayureshwar I", "ময়ূরেশ্বর ১"),
  block(126, "Mayureswar II", "Rampurhat", "Mayureshwar II", "ময়ূরেশ্বর ২"),
  block(127, "Murarai I", "Rampurhat", "মুরারই ১"),
  block(128, "Murarai II", "Rampurhat", "মুরারই ২"),
  municipality(140, "Bolpur", "731204", "বোলপুর"),
  municipality(141, "Dubrajpur", "731123", "দুবরাজপুর"),
  municipality(142, "Nalhati", "731243", "নলহাটি"),
  municipality(143, "Rampurhat", "731224", "রামপুরহাট"),
  municipality(144, "Sainthia", "731234", "সাঁইথিয়া"),
  municipality(145, "Suri", "731101", "Siuri", "সিউড়ি"),
];

function normalize(value: string): string {
  return value.normalize("NFC").toLowerCase()
    .replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)))
    .replace(/[-–—]/g, " ").replace(/\bii\b/g, "2").replace(/\bi\b/g, "1")
    .replace(/\s+/g, " ").trim();
}

export function searchBirbhumLocalities(query: string): Locality[] {
  const q = normalize(query);
  if (!q) return [];
  const tokens = q.split(" ");
  return birbhumLocalities.filter((record) => {
    const value = normalize([record.name, record.kind, ...record.aliases, record.pin ?? ""].join(" "));
    return tokens.every((token) => /^\d+$/.test(token)
      ? value.split(" ").includes(token)
      : value.includes(token));
  });
}
