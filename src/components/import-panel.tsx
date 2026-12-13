"use client";
import { useState } from "react";
import { Check, Download, FileUp, Upload } from "lucide-react";
import Papa from "papaparse";
import type { Directory } from "@/lib/directory";
import type { Preview } from "@/lib/imports";
import { resources, type Resource } from "@/lib/model";
import { message, request } from "@/lib/client";
import { schemas } from "@/lib/forms";
import { titles } from "./admin-editor";
const lookup: Record<Resource, string> = {
  state: "Single state record",
  districts: "slug",
  jurisdictions: "district_slug + jurisdiction_name",
  stations: "district_slug + jurisdiction_name + station_name",
  mlas: "constituency_no",
  guides: "category",
};
export function ImportPanel({ data, onDone }: { data: Directory; onDone: () => Promise<void> }) {
  const [kind, setKind] = useState<Resource>("stations"),
    [format, setFormat] = useState<"csv" | "json">("csv");
  const [content, setContent] = useState(""),
    [preview, setPreview] = useState<Preview | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [fileName, setFileName] = useState("");
  function clear() {
    setPreview(null);
    setError("");
  }
  function template() {
    const rows = kind === "state" ? (data.state ? [data.state] : []) : data[kind];
    const row: Record<string, unknown> = rows[0]
      ? { ...rows[0] }
      : Object.fromEntries(Object.keys(schemas[kind].shape).map((k) => [k, ""]));
    delete row.id;
    delete row.updated_at;
    if ("district_id" in row) {
      row.district_slug = data.districts.find((d) => d.id === row.district_id)?.slug ?? "";
      delete row.district_id;
    }
    if (kind === "stations" && "jurisdiction_id" in row) {
      row.jurisdiction_name =
        data.jurisdictions.find((j) => j.id === row.jurisdiction_id)?.jurisdiction_name ?? "";
      delete row.jurisdiction_id;
    }
    const text =
      format === "json"
        ? JSON.stringify([row], null, 2)
        : Papa.unparse([
            Object.fromEntries(
              Object.entries(row).map(([k, v]) => [k, Array.isArray(v) ? JSON.stringify(v) : v]),
            ),
          ]);
    const url = URL.createObjectURL(
      new Blob([text], { type: format === "json" ? "application/json" : "text/csv" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "banglatrack-" + kind + "." + format;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function send(mode: "preview" | "commit") {
    setBusy(true);
    setError("");
    try {
      const result = await request<Preview>("/api/admin/import", "POST", {
        resource: kind,
        format,
        content,
        mode,
        ...(mode === "commit" ? { revision: preview?.revision } : {}),
      });
      setPreview(result);
      if (mode === "commit") await onDone();
    } catch (e) {
      setError(message(e));
      setPreview(null);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="admin-box form-stack">
      <div className="section-head">
        <FileUp size={20} />
        <h3>Import directory records</h3>
      </div>
      <p>
        Upload up to 500 rows or 1 MiB. Existing records match by {lookup[kind]}. Omitted columns
        keep their saved values.
      </p>
      <div className="form-pair">
        <label>
          Record type
          <select
            aria-label="Record type"
            value={kind}
            onChange={(e) => {
              setKind(e.target.value as Resource);
              clear();
            }}
          >
            {resources.map((r) => (
              <option key={r} value={r}>
                {titles[r]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Format
          <select
            aria-label="Format"
            value={format}
            onChange={(e) => {
              setFormat(e.target.value as "csv" | "json");
              clear();
            }}
          >
            <option value="csv">CSV</option>
            <option value="json">JSON</option>
          </select>
        </label>
      </div>
      <button type="button" className="text-link" onClick={template}>
        <Download size={15} /> Download example
      </button>
      <label className="upload-box">
        <Upload size={22} />
        <span>{fileName || "Choose a CSV or JSON file"}</span>
        <input
          type="file"
          accept=".csv,.json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            clear();
            setContent("");
            setFileName(file.name);
            if (file.size > 1048576) {
              setError("Choose a file up to 1 MiB.");
              return;
            }
            try {
              setContent(await file.text());
              setFormat(file.name.toLowerCase().endsWith(".json") ? "json" : "csv");
            } catch {
              setError("The file could not be read.");
            }
          }}
        />
      </label>
      <label>
        File contents
        <textarea
          className="import-text"
          value={content}
          placeholder={format === "csv" ? "Paste CSV with a header row" : "Paste a JSON array"}
          onChange={(e) => {
            setContent(e.target.value);
            clear();
          }}
        />
      </label>
      <div className="button-row">
        <button className="btn" disabled={!content || busy} onClick={() => send("preview")}>
          {busy ? "Working…" : "Validate and preview"}
        </button>
        {preview?.revision && !preview.saved && (
          <button className="btn primary" disabled={busy} onClick={() => send("commit")}>
            <Check size={15} /> Save {preview.rows.length}{" "}
            {preview.rows.length === 1 ? "row" : "rows"}
          </button>
        )}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {preview && (
        <div>
          <h4>
            {preview.saved
              ? preview.saved + " " + (preview.saved === 1 ? "record" : "records") + " saved"
              : "Validation preview"}
          </h4>
          <div className="preview-rows">
            {preview.rows.map((r) => (
              <details key={r.row}>
                <summary>
                  <b>Row {r.row}</b>
                  <span className={r.error ? "error-text" : "preview-action"}>{r.action}</span>
                  {r.name || r.error}
                </summary>
                {r.error ? (
                  <p className="error">{r.error}</p>
                ) : (
                  <dl className="preview-fields">
                    {Object.entries(r.values).map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>
                          {r.previous && JSON.stringify(r.previous[k]) !== JSON.stringify(v) && (
                            <del>{String(r.previous[k] ?? "—")} → </del>
                          )}
                          {typeof v === "object" ? JSON.stringify(v) : String(v ?? "—")}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </details>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
