import { createHash } from "node:crypto";
import Papa from "papaparse";
import { z } from "zod";
import { db } from "@/db";
import { directory, type Directory } from "./directory";
import { HttpError } from "./http";
import { persist, type Fields } from "./admin-store";
import { schemas } from "./forms";
import { resources, type Resource } from "./model";

export const importInput = z.strictObject({
  resource: z.enum(resources),
  format: z.enum(["csv", "json"]),
  content: z.string().min(1).max(1048576),
  mode: z.enum(["preview", "commit"]),
  revision: z.string().length(64).optional(),
});
export type PreviewRow = {
  row: number;
  action: "Insert" | "Update" | "Error";
  name: string;
  values: Fields;
  previous?: Fields;
  id?: number;
  error?: string;
};
export type Preview = { rows: PreviewRow[]; revision: string | null; saved: number };
const keys: Record<Resource, string[]> = {
  state: [],
  districts: ["slug"],
  jurisdictions: ["district_id", "jurisdiction_name"],
  stations: ["jurisdiction_id", "station_name"],
  mlas: ["constituency_no"],
  guides: ["category"],
};
const labels: Record<Resource, string> = {
  state: "state_name",
  districts: "name",
  jurisdictions: "jurisdiction_name",
  stations: "station_name",
  mlas: "constituency_name",
  guides: "title",
};
export function parseFile(format: "csv" | "json", content: string): unknown[] {
  const clean = content.replace(/^\uFEFF/, "");
  let rows: unknown;
  if (format === "json") {
    try {
      rows = JSON.parse(clean);
    } catch {
      throw new HttpError(422, "Invalid JSON. Supply an array of records.");
    }
  } else {
    const parsed = Papa.parse<Fields>(clean, {
      header: true,
      skipEmptyLines: "greedy",
      delimiter: ",",
      transformHeader: (h) => h.trim(),
    });
    if (parsed.errors.length || Object.keys(parsed.meta.renamedHeaders ?? {}).length)
      throw new HttpError(
        422,
        "Invalid CSV headings or rows. " +
          (parsed.errors[0]?.message ?? "Duplicate column heading."),
      );
    rows = parsed.data.map((row) =>
      Object.fromEntries(Object.entries(row).filter(([, v]) => v !== "")),
    );
  }
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 500)
    throw new HttpError(422, "Upload between 1 and 500 records at a time.");
  return rows;
}
function resolveReferences(kind: Resource, record: Fields, d: Directory) {
  const row = { ...record };
  if ("district_slug" in row) {
    const district = d.districts.find((v) => v.slug === row.district_slug);
    if (!district || ("district_id" in row && Number(row.district_id) !== district.id))
      throw new Error("Unknown or conflicting district slug.");
    row.district_id = district.id;
    delete row.district_slug;
  }
  if (kind === "stations" && "jurisdiction_name" in row) {
    const unit = d.jurisdictions.find(
      (v) =>
        v.jurisdiction_name === row.jurisdiction_name && v.district_id === Number(row.district_id),
    );
    if (!unit || ("jurisdiction_id" in row && Number(row.jurisdiction_id) !== unit.id))
      throw new Error("Jurisdiction was not found in that district.");
    row.jurisdiction_id = unit.id;
    delete row.jurisdiction_name;
  }
  for (const key of ["district_id", "jurisdiction_id", "constituency_no"])
    if (key in row) row[key] = Number(row[key]);
  for (const key of ["steps", "required_documents", "emergency_helplines"]) {
    if (typeof row[key] === "string") {
      try {
        row[key] = JSON.parse(row[key]);
      } catch {
        throw new Error(key + " must contain a JSON array.");
      }
    }
  }
  return row;
}
function naturalKey(kind: Resource, row: Fields) {
  const parts = keys[kind].map((k) => {
    if (row[k] === undefined || row[k] === null || row[k] === "")
      throw new Error("Missing lookup column: " + k);
    return String(row[k]).trim();
  });
  return JSON.stringify(parts);
}
export function previewRows(kind: Resource, input: unknown[], d: Directory): PreviewRow[] {
  const existing: Fields[] = kind === "state" ? (d.state ? [d.state] : []) : d[kind];
  const byKey = new Map(existing.map((row) => [naturalKey(kind, row), row]));
  const seen = new Set<string>();
  const districtNames = new Map(d.districts.map((v) => [v.name, v.slug]));
  const districtKeys = new Map(d.districts.map((v) => [v.geojson_key, v.slug]));
  return input.map((raw, i) => {
    try {
      const fields = resolveReferences(kind, z.record(z.string(), z.unknown()).parse(raw), d);
      const key = naturalKey(kind, fields);
      if (seen.has(key)) throw new Error("The file contains the same record twice.");
      seen.add(key);
      const old = byKey.get(key);
      const before = { ...old };
      delete before.id;
      delete before.updated_at;
      const values: Fields = schemas[kind].parse({ ...before, ...fields });
      if ("district_id" in values && !d.districts.some((v) => v.id === values.district_id))
        throw new Error("District does not exist.");
      if (
        kind === "stations" &&
        !d.jurisdictions.some(
          (v) => v.id === values.jurisdiction_id && v.district_id === values.district_id,
        )
      )
        throw new Error("Station and jurisdiction must be in the same district.");
      if (kind === "districts") {
        const { name, geojson_key, slug } = schemas.districts.parse(values);
        if ([districtNames.get(name), districtKeys.get(geojson_key)].some((s) => s && s !== slug))
          throw new Error("District name or map boundary is already in use.");
        districtNames.set(name, slug);
        districtKeys.set(geojson_key, slug);
      }
      return {
        row: i + 1,
        action: old ? "Update" : "Insert",
        name: String(values[labels[kind]]),
        values,
        previous: old,
        id: old?.id as number | undefined,
      };
    } catch (e) {
      const message =
        e instanceof z.ZodError
          ? e.issues.map((x) => x.path.join(".") + " " + x.message).join(", ")
          : e instanceof Error
            ? e.message
            : "Invalid record.";
      return { row: i + 1, action: "Error", name: "", values: {}, error: message };
    }
  });
}
export async function importDirectory(input: z.infer<typeof importInput>, actorId: string): Promise<Preview> {
  const records = parseFile(input.format, input.content);
  return db().transaction(
    async (tx) => {
      const rows = previewRows(input.resource, records, await directory(tx));
      const revision = rows.some((r) => r.error)
        ? null
        : createHash("sha256")
            .update(JSON.stringify([input.resource, rows]))
            .digest("hex");
      if (input.mode === "preview") return { rows, revision, saved: 0 };
      if (!revision || input.revision !== revision)
        throw new HttpError(
          409,
          "Preview this file again. The contents or directory have changed.",
        );
      for (const row of rows) await persist(tx, input.resource, row.values, actorId, row.id);
      return { rows, revision, saved: rows.length };
    },
    { isolationLevel: "serializable" },
  );
}
