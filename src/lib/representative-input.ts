import { z } from "zod";
import { civicLocalities } from "../data/birbhum-deep-localities";
export const roles = ["MP","MLA","Councillor","Pradhan","Sabhapati","DM","ADM","SDO","BDO","SP","SDPO","OC","IC"] as const;
export const representativeInput = z.object({
 localityId:z.coerce.number().int().refine(n=>civicLocalities.some(l=>l.id===n)),
 role:z.enum(roles),seat:z.string().trim().min(1).max(160).transform(s=>s.toLowerCase()),
 name:z.string().trim().min(2).max(160),contact:z.string().trim().max(200).default(""),
 source:z.url().max(1000).refine(s=>{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password}),
 checked:z.iso.date().refine(s=>s<=new Date().toISOString().slice(0,10))
}).strict();
export const batchInput=z.array(representativeInput).min(1).max(100);
