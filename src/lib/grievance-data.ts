import { z } from "zod";
export const grievanceInput=z.strictObject({
 category:z.string().trim().min(2).max(80),district:z.string().trim().min(2).max(100),locality:z.string().trim().max(180).default(""),
 details:z.string().trim().min(20).max(5000),name:z.string().trim().max(100).default(""),contact:z.string().trim().max(80).default(""),
 officialHandles:z.string().trim().max(500).default(""),language:z.enum(["en","bn"]).default("en"),
 channels:z.array(z.enum(["x","facebook","instagram"])).max(3).default([]),
 drafts:z.strictObject({x:z.string().max(6000),facebook:z.string().max(20000),instagram:z.string().max(20000)}),
 confirmAccuracy:z.literal(true),confirmPrivacy:z.literal(true),
});
