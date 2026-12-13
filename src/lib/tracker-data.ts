import { z } from "zod";
import { categories, statuses } from "./model";
export const trackerInput = z
  .strictObject({
    district_id: z.number().int().positive(),
    police_station_id: z.number().int().positive().nullable(),
    category: z.enum(categories),
    reference_number: z.string().trim().min(1).max(120),
    title: z.string().trim().min(1).max(200),
    status: z.enum(statuses),
    filed_date: z.iso.date(),
    next_followup_date: z.iso.date().nullable(),
    notes: z.string().trim().max(5000).nullable(),
    completed_checklist_steps: z.array(z.number().int().positive()).max(60),
  })
  .refine((x) => !x.next_followup_date || x.next_followup_date >= x.filed_date, {
    message: "A follow-up cannot precede the filing date.",
    path: ["next_followup_date"],
  });
export type TrackerInput = z.infer<typeof trackerInput>;
