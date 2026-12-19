import { z } from "zod";
import { civicLocalities } from "../data/birbhum-deep-localities";
import { isOfficialSource } from "./representative-input";

export const jurisdictionKinds = ["ASSEMBLY", "PARLIAMENT", "POLICE"] as const;
export const jurisdictionInput = z.object({
 localityId: z.number().int().refine(id => civicLocalities.some(l => l.id === id)),
 kind: z.enum(jurisdictionKinds),
 authorityId: z.string().trim().min(1).max(160),
 authorityName: z.string().trim().min(1).max(200),
 source: z.url().max(1000).refine(s => { const u = new URL(s); return u.protocol === "https:" && !u.username && !u.password && isOfficialSource(s); }),
 checked: z.iso.date().refine(s => s <= new Date().toISOString().slice(0,10)),
 evidence: z.string().trim().min(1).max(1000),
}).strict();
export type JurisdictionInput = z.infer<typeof jurisdictionInput>;
export type JurisdictionRecord = JurisdictionInput & {status: "DRAFT" | "VERIFIED" | "PUBLISHED"; verifiedOn: string | null};

// Exact locality only. Conflicting published authority IDs fail closed.
// No PIN, name similarity, or administrative-parent inference.
export function publishedJurisdictions(localityId: number, rows: readonly JurisdictionRecord[]) {
 return jurisdictionKinds.flatMap(kind => {
  const matches = rows.filter(r => r.localityId === localityId && r.kind === kind && r.status === "PUBLISHED" && r.verifiedOn && jurisdictionInput.safeParse({localityId:r.localityId,kind:r.kind,authorityId:r.authorityId,authorityName:r.authorityName,source:r.source,checked:r.checked,evidence:r.evidence}).success);
  return matches.length === 1 ? matches : [];
 });
}
