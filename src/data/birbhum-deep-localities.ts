import { birbhumLocalities, type Locality } from "./birbhum-localities";

export const gpSource = "https://birbhumdprdo.in/reportps";
export const wardSource = "https://rampurhatmunicipality.in/councilors.html";
export const deepSourceAccessed = "14 Dec 2026";
export type DeepLocality = {
  id: number;
  name: string;
  kind: "Gram panchayat" | "Village" | "Municipal ward";
  parentId: number;
  aliases: string[];
  source: string;
};
export type CivicLocality = Locality | DeepLocality;

// Internal IDs are assigned once, using the source snapshot's row numbers.
// They are not official LGD codes; do not renumber when refreshing records.
const gpGroups: readonly (readonly [number, number, string])[] = [
  [117,1,"BAHIRI-PANCHSHOWA|KANKALITALA|KASBA|RAIPUR-SUPUR|RUPPUR|SARPALEHANA-ALBANDHA|SATTORE|SIAN-MULUK|SINGHEE"],
  [116,10,"BALIJURI|CHINPAI|GOHALIARA|HETAMPUR|JASHPUR|LAXMI-NARAYANPUR|LOBA|PADUMA|PARULIA|SAHAPUR"],
  [118,20,"BATIKAR|BELATI|DHARAMPUR|GHURISHA|ILLAMBAZAR|JOYDEV-KENDULI|MONGOLDIHI|NANASOLE|SIRSHA"],
  [115,29,"BABUIJORE|BARRAH|HAZRATPUR|KENDGORE|KHOYRASOLE|LOKEPUR|NAKRAKONDA|PANCHRA|PARSUNDI|RUPUSPUR"],
  [120,39,"BIPRATIKURI|CHAUHATTA-MAHODARI-I|CHAUHATTA-MAHODARI-II|DWARAKA|HATIA|INDUS|JAMNA|KURUNNAHAR|LABPUR-I|LABPUR-II|THIBA"],
  [125,50,"BAJITPUR|BARATURIGRAM|DABUK|DAKSHINGRAM|JHIKODDA|KANACHI|MOLLARPUR-I|MOLLARPUR-II|TALOWAN"],
  [126,59,"DASPALSA|DHEKA|KALESWAR|KUNDOLA|MAYURESWAR|SATPALSA|ULKUNDA"],
  [113,66,"ANGARGARIA|BHARKATA|BHUTURA|CHARICHA|DEUCHA|GONPUR|HINGLOW|KAPISTA|MAHAMADBAZAR|PURANAGRAM|RAMPUR|SEKEDDA"],
  [127,78,"CHATRA|DUMURGRAM|GORSHA|MAHURAPUR|MURARAI|PALSA|RAJGRAM"],
  [128,85,"AMDOLE|JAJIGRAM|KUSHMORE-I|KUSHMORE-II|MITRAPUR|NANDIGRAM|PAIKAR-I|PAIKAR-II|RUDRANAGAR"],
  [123,94,"BANIOR|BARLA|BAUTIA|HARIDASPUR|KAITHA-I|KAITHA-II|KALITHA|KURUMGRAM|PAIKPARA"],
  [124,103,"BARA-I|BARA-II|BHADRAPUR-I|BHADRAPUR-II|NOAPARA|SHITALGRAM"],
  [119,109,"BARASAOTA|CHANDIDASNANOOR|CHARKALGRAM|DASKALGRAM-KAREYA-I|DASKALGRAM-KAREYA-II|JALUNDI|KIRNAHAR-I|KIRNAHAR-II|NAWANAGAR-KADDA|THUPSARA|UCHKARAN"],
  [114,120,"BHABANIPUR|CHANDRAPUR|GANGMURI-JOYPUR|RAJNAGAR|TANTIPARA"],
  [121,125,"AYAS|BARSHAL|BONHAT|DAKHALBATI|KASTHOGORA|KHARUN|KUSUMBA|MASHRA|NARAYANPUR"],
  [122,134,"BISHNUPUR|BUDHIGRAM|DUNIGRAM|HANSAN-I|HANSAN-II|KALUHA|MARGRAM-I|MARGRAM-II|SAHAPUR"],
  [112,143,"AHMEDPUR|AMARPUR|BANAGRAM|BHROMORKOL|DERIAPUR|FULUR|HATORA|HORISARA|MATHPALSA|PANRUI|SANGRA|SREENIDHIPUR"],
  [110,155,"ALUNDA|BHURKUNA|KARIDHYA|KHATANGA|MALLICKPUR|NAGARI|TILPARA"],
  [111,162,"ABINASHPUR|BANSHANKA|DOMDAMA|KENDUA|KOMA|PURANDARPUR"],
];
const gpAliases: Record<string, string[]> = {
  KUSUMBA: ["কুসুম্বা", "কুসুমবা"],
  KHARUN: ["খরুন"],
  BARSHAL: ["বরশাল"],
  BONHAT: ["বনহাট"],
  MASHRA: ["মাশড়া"],
  "MARGRAM-I": ["মাড়গ্রাম ১"],
  "MARGRAM-II": ["মাড়গ্রাম ২"],
  DUNIGRAM: ["দুনিগ্রাম"],
};
const gps: DeepLocality[] = gpGroups.flatMap(([parentId, first, names]) =>
  names.split("|").map((name, i) => ({
    id: 1000 + first + i, name, kind: "Gram panchayat", parentId,
    aliases: gpAliases[name] ?? [], source: gpSource,
  })),
);
const wards: DeepLocality[] = Array.from({ length: 18 }, (_, i) => {
  const ward = i + 1;
  return { id: 2000 + ward, name: "Ward " + ward, kind: "Municipal ward", parentId: 143,
    aliases: ["Rampurhat Ward " + ward, "রামপুরহাট ওয়ার্ড " + ward, "ওয়ার্ড " + ward], source: wardSource };
});
const villages: DeepLocality[] = [
  { id: 3001, name: "Chakaipur", kind: "Village", parentId: 1131, aliases: ["চাকাইপুর"], source: "https://birbhumdprdo.in/gpprofile?a_id=108886" },
  { id: 3002, name: "Barshal", kind: "Village", parentId: 1126, aliases: ["বরশাল"], source: "https://birbhumdprdo.in/gpprofile?a_id=108881" },
  { id: 3003, name: "Chakpara", kind: "Village", parentId: 1130, aliases: ["চাকপাড়া"], source: "https://birbhumdprdo.in/gpprofile?a_id=108885" },
];
export const deepLocalities: readonly DeepLocality[] = [...gps, ...wards, ...villages];
export const civicLocalities: readonly CivicLocality[] = [...birbhumLocalities, ...deepLocalities];
const byId = new Map(civicLocalities.map((entry) => [entry.id, entry]));

export function localityParent(entry: CivicLocality): CivicLocality | undefined {
  if ("parentId" in entry) return byId.get(entry.parentId);
  if (entry.kind === "Development block")
    return birbhumLocalities.find((parent) => parent.kind === "Subdivision" && parent.name === entry.subdivision);
  return undefined;
}
export function localityPath(entry: CivicLocality): CivicLocality[] {
  const path = [entry];
  const visited = new Set([entry.id]);
  let parent = localityParent(entry);
  while (parent && !visited.has(parent.id)) {
    path.unshift(parent);
    visited.add(parent.id);
    parent = localityParent(parent);
  }
  return path;
}
export function localityChildren(id: number): CivicLocality[] {
  return civicLocalities.filter((entry) => localityParent(entry)?.id === id);
}
function normalize(value: string) {
  return value.normalize("NFC").toLowerCase()
    .replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)))
    .replace(/[-–—]/g, " ").replace(/\bii\b/g, "2").replace(/\bi\b/g, "1")
    .replace(/\s+/g, " ").trim();
}
export function searchDeepLocalities(query: string): DeepLocality[] {
  const q = normalize(query);
  if (!q) return [];
  const tokens = q.split(" ");
  const matches = (token: string, value: string) => /^\d+$/.test(token) ? value.split(" ").includes(token) : value.includes(token);
  return deepLocalities.filter((entry) => {
    // Require the ward qualifier; a block number or PIN is not a ward.
    if (entry.kind === "Municipal ward" && !/(ward|ওয়ার্ড|ওয়ার্ড)/u.test(q)) return false;
    const own = normalize([entry.name, ...entry.aliases].join(" "));
    const combined = normalize([own, entry.kind, ...localityPath(entry).slice(0, -1).map((p) => p.name), "Birbhum"].join(" "));
    return tokens.some((token) => matches(token, own)) &&
      tokens.every((token) => matches(token, combined));
  });
}
