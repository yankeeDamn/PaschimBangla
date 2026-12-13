"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2, X } from "lucide-react";
import type { Directory } from "@/lib/directory";
import {
  categories,
  designations,
  divisions,
  type Resource,
  type GuideStep,
  type Helpline,
} from "@/lib/model";
import { schemas, labels } from "@/lib/forms";
import { districtSeed } from "@/data/districts";
import { message, request } from "@/lib/client";
export type FormFields = Record<string, unknown>;
export const titles: Record<Resource, string> = {
  state: "State governance",
  districts: "Districts",
  jurisdictions: "Police jurisdictions",
  stations: "Police stations",
  mlas: "Assembly seats",
  guides: "Action guides",
};
export const recordLabel: Record<Resource, string> = {
  state: "state_name",
  districts: "name",
  jurisdictions: "jurisdiction_name",
  stations: "station_name",
  mlas: "constituency_name",
  guides: "title",
};
const optionalFields = new Set([
  "ruling_party",
  "chief_minister",
  "governor",
  "hq_town",
  "dm_name",
  "dm_phone",
  "dm_email",
  "official_portal_url",
  "officer_name",
  "control_room_phone",
  "official_email",
  "officer_in_charge",
  "pin_codes",
  "landline",
  "mobile",
  "address",
  "contact_info",
  "timeline",
  "latitude",
  "longitude",
]);
const newStep = (): GuideStep => ({ step_no: 1, title: "", description: "", official_link: "" });
function defaults(kind: Resource, districtId: number): FormFields {
  const values: FormFields = {};
  for (const key of Object.keys(schemas[kind].shape))
    values[key] = optionalFields.has(key) ? null : "";
  if (kind === "state")
    Object.assign(values, { state_name: "West Bengal", emergency_helplines: [] });
  if ("district_id" in values) values.district_id = districtId;
  if (kind === "guides")
    Object.assign(values, {
      category: categories[0],
      steps: [newStep()],
      required_documents: [],
      timeline: "",
    });
  return values;
}
function StepEditor({
  steps,
  onChange,
}: {
  steps: GuideStep[];
  onChange: (v: GuideStep[]) => void;
}) {
  function reorder(from: number, to: number) {
    const v = [...steps];
    v.splice(to, 0, v.splice(from, 1)[0]);
    onChange(v.map((s, i) => ({ ...s, step_no: i + 1 })));
  }
  return (
    <fieldset className="rich-editor">
      <legend>Checklist steps</legend>
      {steps.map((s, i) => (
        <div key={i} className="rich-row">
          <div className="row-between">
            <span className="mini-tag">Step {s.step_no}</span>
            <div className="mini-actions">
              <button
                type="button"
                disabled={i === 0}
                aria-label={"Move step " + s.step_no + " up"}
                onClick={() => reorder(i, i - 1)}
              >
                <ArrowUp size={14} />
              </button>
              <button
                type="button"
                disabled={i === steps.length - 1}
                aria-label={"Move step " + s.step_no + " down"}
                onClick={() => reorder(i, i + 1)}
              >
                <ArrowDown size={14} />
              </button>
              <button
                type="button"
                aria-label={"Remove step " + s.step_no}
                onClick={() =>
                  onChange(
                    steps.filter((_, j) => i !== j).map((v, k) => ({ ...v, step_no: k + 1 })),
                  )
                }
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          {(["title", "description", "official_link"] as const).map((k) => (
            <label key={k}>
              {k === "official_link"
                ? "Official link"
                : k === "title"
                  ? "Step title"
                  : "Instructions"}
              {k === "description" ? (
                <textarea
                  required
                  value={s[k]}
                  onChange={(e) =>
                    onChange(steps.map((v, j) => (i === j ? { ...v, [k]: e.target.value } : v)))
                  }
                />
              ) : (
                <input
                  type={k === "official_link" ? "url" : "text"}
                  required
                  value={s[k]}
                  onChange={(e) =>
                    onChange(steps.map((v, j) => (i === j ? { ...v, [k]: e.target.value } : v)))
                  }
                />
              )}
            </label>
          ))}
        </div>
      ))}
      <button
        className="btn"
        type="button"
        onClick={() =>
          onChange([
            ...steps,
            { ...newStep(), step_no: Math.max(0, ...steps.map((s) => s.step_no)) + 1 },
          ])
        }
      >
        <Plus size={14} /> Add step
      </button>
    </fieldset>
  );
}
function HelplineEditor({
  lines,
  onChange,
}: {
  lines: Helpline[];
  onChange: (v: Helpline[]) => void;
}) {
  return (
    <fieldset className="rich-editor">
      <legend>Emergency helplines</legend>
      {lines.map((line, i) => (
        <div className="helpline-edit" key={i}>
          {(["label", "number"] as const).map((k) => (
            <label key={k}>
              {k === "label" ? "Helpline name" : "Number"}
              <input
                required
                value={line[k]}
                onChange={(e) =>
                  onChange(lines.map((v, j) => (i === j ? { ...v, [k]: e.target.value } : v)))
                }
              />
            </label>
          ))}
          <button
            type="button"
            aria-label={"Remove helpline " + (i + 1)}
            className="icon-btn"
            onClick={() => onChange(lines.filter((_, j) => i !== j))}
          >
            <X size={15} />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() => onChange([...lines, { label: "", number: "" }])}
      >
        <Plus size={14} /> Add helpline
      </button>
    </fieldset>
  );
}
export function AdminEditor({
  kind,
  row,
  districtId,
  data,
  onDone,
  onCancel,
}: {
  kind: Resource;
  row?: FormFields;
  districtId: number;
  data: Directory;
  onDone: () => Promise<void>;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<FormFields>(() => ({
    ...defaults(kind, districtId),
    ...row,
  }));
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [docs, setDocs] = useState(((values.required_documents ?? []) as string[]).join("\n"));
  function set(key: string, value: unknown) {
    setValues((v) => ({
      ...v,
      [key]: value,
      ...(key === "district_id" && kind === "stations" ? { jurisdiction_id: "" } : {}),
    }));
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const fields = { ...values };
      delete fields.id;
      delete fields.updated_at;
      if (kind === "guides")
        fields.required_documents = docs
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
      await request(
        "/api/admin/" + kind,
        row ? "PATCH" : "POST",
        row ? { id: row.id, values: fields } : { values: fields },
      );
      await onDone();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  const options: Record<string, (readonly [string | number, string])[]> = {
    district_id: data.districts.map((d) => [d.id, d.name]),
    jurisdiction_id: data.jurisdictions
      .filter((j) => j.district_id === Number(values.district_id))
      .map((j) => [j.id, j.jurisdiction_name]),
    division: divisions.map((v) => [v, v]),
    head_designation: designations.map((v) => [v, v]),
    category: categories.map((v) => [v, v]),
    geojson_key: districtSeed.map((d) => [d.geojson_key, d.geojson_key]),
  };
  return (
    <form className="editor form-stack" onSubmit={submit}>
      <div className="row-between">
        <h3>{row ? "Edit record" : "New record"}</h3>
        <button className="icon-btn" type="button" aria-label="Close editor" onClick={onCancel}>
          <X size={17} />
        </button>
      </div>
      <div className="edit-fields">
        {Object.keys(schemas[kind].shape).map((k) => {
          if (k === "steps")
            return (
              <StepEditor key={k} steps={values[k] as GuideStep[]} onChange={(v) => set(k, v)} />
            );
          if (k === "emergency_helplines")
            return (
              <HelplineEditor key={k} lines={values[k] as Helpline[]} onChange={(v) => set(k, v)} />
            );
          if (k === "required_documents")
            return (
              <label key={k} className="wide-field">
                {labels[k]}
                <textarea
                  placeholder="One document per line"
                  value={docs}
                  onChange={(e) => setDocs(e.target.value)}
                />
              </label>
            );
          const val = String(values[k] ?? "");
          return (
            <label key={k} className={k === "timeline" || k === "address" ? "wide-field" : ""}>
              {labels[k]}
              {options[k] ? (
                <select
                  aria-label={labels[k]}
                  value={val}
                  required
                  onChange={(e) =>
                    set(k, k.endsWith("_id") ? Number(e.target.value) : e.target.value)
                  }
                >
                  <option value="">Select…</option>
                  {options[k].map(([v, l]) => (
                    <option value={v} key={v}>
                      {l}
                    </option>
                  ))}
                </select>
              ) : k === "timeline" || k === "address" ? (
                <textarea value={val} onChange={(e) => set(k, e.target.value)} />
              ) : (
                <input
                  value={val}
                  type={
                    k.includes("email")
                      ? "email"
                      : k.endsWith("_url")
                        ? "url"
                        : k === "constituency_no"
                          ? "number"
                          : "text"
                  }
                  required={!optionalFields.has(k)}
                  onChange={(e) => set(k, e.target.value || (optionalFields.has(k) ? null : ""))}
                />
              )}
            </label>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="button-row">
        <button disabled={busy} className="btn primary">
          <Save size={15} />
          {busy ? "Saving…" : "Save record"}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
