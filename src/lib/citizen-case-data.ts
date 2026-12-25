import { z } from "zod";

export const citizenCaseInput = z.object({
  id: z.string().trim().min(1).max(80).regex(/^[A-Za-z0-9_-]+$/),
  issue: z.number().int().min(0).max(100),
  title: z.string().trim().min(1).max(300),
  reference: z.string().max(120).default(""),
  followUp: z.string().max(10).regex(/^($|[0-9]{4}-[0-9]{2}-[0-9]{2})$/).default(""),
  status: z.number().int().min(0).max(3),
});
export const citizenCaseBatch = z.object({ cases: z.array(citizenCaseInput).max(100) });
export const citizenCaseDelete = z.object({
  ids: z.array(z.string().trim().min(1).max(80).regex(/^[A-Za-z0-9_-]+$/)).min(1).max(100),
});
export type CitizenCaseInput = z.infer<typeof citizenCaseInput>;
