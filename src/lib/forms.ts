import { z } from "zod";
import { categories, designations, divisions } from "./model";
import { districtSeed } from "@/data/districts";
const title = z.string().trim().min(1).max(200);
const optional = z.string().trim().max(500).nullable().optional();
const email = z.email().max(254).nullable().optional();
const phone = z
  .string()
  .trim()
  .regex(/^[+\d][\d ()-]{1,28}$/, "Enter a single telephone number.")
  .nullable()
  .optional();
const http = z.url({ protocol: /^https?$/ }).max(1600);
const positive = z.coerce.number().int().positive();
const step = z.strictObject({
  step_no: positive.max(999),
  title,
  description: z.string().trim().min(1).max(2500),
  official_link: http,
});
const steps = z
  .array(step)
  .min(1)
  .max(60)
  .refine(
    (v) => new Set(v.map((s) => s.step_no)).size === v.length,
    "Step numbers must be unique.",
  );
export const schemas = {
  state: z.strictObject({
    state_name: title,
    ruling_party: optional,
    chief_minister: optional,
    governor: optional,
    emergency_helplines: z
      .array(z.strictObject({ label: title, number: z.string().regex(/^[+\d][\d ()-]{1,28}$/) }))
      .max(30),
  }),
  districts: z.strictObject({
    name: title,
    slug: title.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    division: z.enum(divisions),
    geojson_key: title.refine(
      (s) => districtSeed.some((d) => d.geojson_key === s),
      "Choose a key in the bundled map.",
    ),
    hq_town: optional,
    dm_name: optional,
    dm_phone: phone,
    dm_email: email,
    official_portal_url: http.nullable().optional(),
  }),
  jurisdictions: z.strictObject({
    district_id: positive,
    jurisdiction_name: title,
    head_designation: z.enum(designations),
    officer_name: optional,
    control_room_phone: phone,
    official_email: email,
  }),
  stations: z
    .strictObject({
      district_id: positive,
      jurisdiction_id: positive,
      station_name: title,
      officer_in_charge: optional,
      pin_codes: z
        .string()
        .regex(/^[1-9]\d{5}(?:[\s,]+[1-9]\d{5})*$/, "Use six-digit PIN codes separated by commas.")
        .max(1000)
        .nullable()
        .optional(),
      landline: phone,
      mobile: phone,
      address: optional,
      latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
      longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
    })
    .refine(
      (s) => (s.latitude == null) === (s.longitude == null),
      "Enter both station coordinates or leave both empty.",
    ),
  mlas: z.strictObject({
    district_id: positive,
    constituency_no: positive.max(294),
    constituency_name: title,
    mla_name: title,
    party: title,
    contact_info: optional,
  }),
  guides: z.strictObject({
    category: z.enum(categories),
    title,
    steps,
    required_documents: z.array(title).max(50),
    timeline: z.string().trim().max(2500),
  }),
};
export const labels: Record<string, string> = {
  state_name: "State name",
  ruling_party: "Government in power",
  chief_minister: "Chief minister",
  governor: "Governor",
  emergency_helplines: "Helplines",
  name: "District name",
  slug: "District slug",
  division: "Administrative division",
  geojson_key: "Map boundary",
  hq_town: "Headquarters",
  dm_name: "DM / collector name",
  dm_phone: "Office phone",
  dm_email: "Office email",
  official_portal_url: "Official website",
  district_id: "District",
  jurisdiction_id: "Police jurisdiction",
  jurisdiction_name: "Jurisdiction name",
  head_designation: "Head designation",
  officer_name: "Officer name",
  control_room_phone: "Control room phone",
  official_email: "Official email",
  station_name: "Station name",
  officer_in_charge: "Officer in charge (OC / IC)",
  pin_codes: "PIN codes",
  landline: "Landline",
  mobile: "Mobile",
  address: "Address",
  latitude: "Station latitude",
  longitude: "Station longitude",
  constituency_no: "Constituency number",
  constituency_name: "Constituency",
  mla_name: "MLA name",
  party: "Political party",
  contact_info: "Public contact information",
  category: "Issue type",
  title: "Guide title",
  steps: "Checklist steps",
  required_documents: "Documents to have ready",
  timeline: "Timeline",
};
