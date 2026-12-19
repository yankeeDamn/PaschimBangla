// Pure coverage logic: no database or network access, so it can be unit tested and used by server and client code.
import { civicLocalities, localityPath, type CivicLocality } from "../data/birbhum-deep-localities";

export const RAMPURHAT_SUBDIVISION_ID = 103;
export const RAMPURHAT_MUNICIPALITY_ID = 143;
export type RepStatus = "DRAFT" | "VERIFIED" | "PUBLISHED";
export type CoverageState = RepStatus | "MISSING";
export type RepLike = { localityId: number; role: string; status?: RepStatus };
export type ExpectedSeat = { localityId: number; role: string; group: string };

// Administrative roles that follow the official administrative hierarchy (a block office serves every GP in the block).
// Electoral roles (MLA, MP) are never inherited: constituency membership must be confirmed per locality.
// Police roles are never inherited: station jurisdiction is not established by this directory.
export const inheritedRoles: readonly string[] = ["SDO", "DM", "ADM", "BDO", "Sabhapati"];
export const policeRoles: readonly string[] = ["SP", "SDPO", "OC", "IC"];
export const electoralRoles: readonly string[] = ["MP", "MLA"];

export function inRampurhatScope(l: CivicLocality) {
  return localityPath(l).some((p) => p.id === RAMPURHAT_SUBDIVISION_ID || p.id === RAMPURHAT_MUNICIPALITY_ID);
}
// The seats an area is expected to have. Derived only from the locality index, never from guesses about people.
export function expectedRoles(l: CivicLocality): string[] {
  if (!inRampurhatScope(l)) return [];
  switch (l.kind) {
    case "Subdivision": return ["SDO"];
    case "Development block": return ["BDO", "Sabhapati"];
    case "Gram panchayat": return ["Pradhan"];
    case "Municipal ward": return ["Councillor"];
    case "Municipality": return l.id === RAMPURHAT_MUNICIPALITY_ID ? ["MLA", "MP", "IC"] : [];
    default: return [];
  }
}
function groupOf(l: CivicLocality) {
  const path = localityPath(l);
  const block = path.find((p) => p.kind === "Development block");
  if (block) return block.name;
  if (path.some((p) => p.id === RAMPURHAT_MUNICIPALITY_ID)) return "Rampurhat Municipality";
  return "Rampurhat Subdivision";
}
export function expectedSeats(): ExpectedSeat[] {
  return civicLocalities.flatMap((l) => expectedRoles(l).map((role) => ({ localityId: l.id, role, group: groupOf(l) })));
}
const rank: Record<CoverageState, number> = { MISSING: 0, DRAFT: 1, VERIFIED: 2, PUBLISHED: 3 };
export function coverage(rows: readonly RepLike[]) {
  const best = new Map<string, CoverageState>();
  for (const r of rows) {
    const key = r.localityId + ":" + r.role;
    const state = (r.status ?? "DRAFT") as CoverageState;
    if (rank[state] > rank[best.get(key) ?? "MISSING"]) best.set(key, state);
  }
  const cells = expectedSeats().map((s) => ({ ...s, state: best.get(s.localityId + ":" + s.role) ?? ("MISSING" as CoverageState) }));
  const blank = () => ({ expected: 0, PUBLISHED: 0, VERIFIED: 0, DRAFT: 0, MISSING: 0 });
  const summary = blank();
  const groups = new Map<string, ReturnType<typeof blank>>();
  for (const c of cells) {
    const g = groups.get(c.group) ?? blank();
    for (const t of [summary, g]) { t.expected++; t[c.state]++; }
    groups.set(c.group, g);
  }
  return { cells, summary, groups: [...groups].map(([group, counts]) => ({ group, ...counts })), missing: cells.filter((c) => c.state === "MISSING") };
}
type Published = { localityId: number; role: string; seat: string };
// Records to show for a locality: exact matches plus inherited administrative roles from official parent bodies.
export function recordsForLocality<T extends Published>(l: CivicLocality, published: readonly T[]) {
  const ancestors = new Set(localityPath(l).filter((p) => p.id !== l.id).map((p) => p.id));
  return {
    exact: published.filter((r) => r.localityId === l.id),
    inherited: published.filter((r) => ancestors.has(r.localityId) && inheritedRoles.includes(r.role)),
  };
}
// Expected roles with no published record for this exact locality, including roles that inherit from a parent.
export function missingRoles(l: CivicLocality, published: readonly Published[]) {
  const { exact, inherited } = recordsForLocality(l, published);
  const have = new Set([...exact, ...inherited].map((r) => r.role));
  const own = expectedRoles(l);
  // Inherited administrative seats are expected from the parents of GPs and wards so users see what is not yet published.
  const parentRoles = localityPath(l).filter((p) => p.id !== l.id).flatMap((p) => expectedRoles(p)).filter((r) => inheritedRoles.includes(r));
  return [...new Set([...own, ...parentRoles])].filter((r) => !have.has(r));
}
export function coverageLabel(l: CivicLocality, published: readonly Published[]) {
  const own = expectedRoles(l);
  if (!own.length) return "";
  const have = own.filter((r) => published.some((p) => p.localityId === l.id && p.role === r)).length;
  return have + " of " + own.length + " expected records published";
}
export function isPoliceRole(role: string) { return policeRoles.includes(role); }
export function isElectoralRole(role: string) { return electoralRoles.includes(role); }

// Verification date after a status change. Verifying stamps today's date; unpublishing clears it; publishing keeps it.
// Rows verified before migration 0007 have no date, so publishing them records the date of the admin's confirmation.
export function verifiedOnAfter(next: RepStatus, previous: string | null, today: string): string | null {
  if (next === "VERIFIED") return today;
  if (next === "DRAFT") return null;
  return previous ?? today;
}
