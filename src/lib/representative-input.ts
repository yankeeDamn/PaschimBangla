import { z } from "zod";
import { civicLocalities } from "../data/birbhum-deep-localities";
export const roles = ["MP","MLA","Councillor","Pradhan","Sabhapati","DM","ADM","SDO","BDO","SP","SDPO","OC","IC"] as const;
// Official evidence hosts. Government domains plus Digital Sansad and the two Birbhum bodies that publish official registers on non-gov.in domains.
export const officialHostSuffixes = ["gov.in","nic.in","sansad.in","birbhumdprdo.in","rampurhatmunicipality.in"] as const;
export function isOfficialSource(url: string) {
 try{const h=new URL(url).hostname.toLowerCase();return officialHostSuffixes.some(s=>h===s||h.endsWith("."+s))}catch{return false}
}
const note=(max:number)=>z.string().trim().max(max).default("");
export const representativeInput = z.object({
 localityId:z.coerce.number().int().refine(n=>civicLocalities.some(l=>l.id===n)),
 role:z.enum(roles),seat:z.string().trim().min(1).max(160).transform(s=>s.toLowerCase()),
 name:z.string().trim().min(2).max(160),contact:z.string().trim().max(200).default(""),
 source:z.url().max(1000).refine(s=>{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password}),
 checked:z.iso.date().refine(s=>s<=new Date().toISOString().slice(0,10)),
 // Evidence metadata. Optional so existing forms and imports keep working.
 sourceTitle:note(200),sourceDated:note(60),stalenessNote:note(500),mappingNote:note(500),importBatch:note(80)
}).strict();
export const batchInput=z.array(representativeInput).min(1).max(100);
