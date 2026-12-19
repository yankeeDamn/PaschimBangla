"use client";
import { useState } from "react";
import {
  BookOpenCheck,
  CalendarClock,
  Check,
  ChevronDown,
  ClipboardList,
  FileText,
  ListChecks,
  Plus,
  Trash2,
} from "lucide-react";
import type { Directory, District, Tracker } from "@/lib/directory";
import type { TrackerInput } from "@/lib/tracker-data";
import {
  categories,
  indiaToday,
  isDue,
  statuses,
  statusLabel,
  type GuideSnapshot,
} from "@/lib/model";
import { message, request } from "@/lib/client";
import { Empty, OfficialLink } from "./common";

function blank(district_id: number): TrackerInput {
  return {
    district_id,
    police_station_id: null,
    category: categories[0],
    reference_number: "",
    title: "",
    status: "PENDING",
    filed_date: indiaToday(),
    next_followup_date: null,
    notes: "",
    completed_checklist_steps: [],
  };
}
function existing(t: Tracker): TrackerInput {
  return {
    district_id: t.district_id,
    police_station_id: t.police_station_id,
    category: t.category as TrackerInput["category"],
    reference_number: t.reference_number,
    title: t.title,
    status: t.status,
    filed_date: t.filed_date,
    next_followup_date: t.next_followup_date,
    notes: t.notes,
    completed_checklist_steps: t.completed_checklist_steps,
  };
}
export function TrackerBadge({ item }: { item: Tracker }) {
  const due = isDue(item, indiaToday());
  return (
    <span className={"status-chip " + (due ? "due" : item.status === "RESOLVED" ? "resolved" : "")}>
      {due ? "Follow-up due" : statusLabel[item.status]}
    </span>
  );
}
function Checklist({
  guide,
  selected,
  onChange,
}: {
  guide: GuideSnapshot;
  selected: number[];
  onChange: (steps: number[]) => void;
}) {
  return (
    <div className="guide">
      <h4>{guide.title}</h4>
      <div className="timeline">
        <CalendarClock size={16} />
        <p>{guide.timeline || "No timeline listed."}</p>
      </div>
      <details className="docs">
        <summary>
          <FileText size={15} /> Documents to have ready <ChevronDown size={13} />
        </summary>
        {guide.required_documents.length ? (
          <ul>
            {guide.required_documents.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        ) : (
          <p>No documents listed.</p>
        )}
      </details>
      <div className="checklist">
        {guide.steps.map((s) => (
          <div className="check-step" key={s.step_no}>
            <label>
              <input
                type="checkbox"
                checked={selected.includes(s.step_no)}
                onChange={(e) =>
                  onChange(
                    e.target.checked
                      ? [...selected, s.step_no]
                      : selected.filter((n) => n !== s.step_no),
                  )
                }
              />
              <span>
                {s.step_no}. {s.title}
              </span>
            </label>
            <p>{s.description}</p>
            <OfficialLink href={s.official_link}>Official guidance</OfficialLink>
          </div>
        ))}
      </div>
    </div>
  );
}
export function TrackerPanel({
  district,
  data,
  items,
  onSave,
  onDelete,
  initialId,
  stationId,
  filterName,
  clearFilter,
}: {
  district: District;
  data: Directory;
  items: Tracker[];
  onSave: (t: Tracker) => void;
  onDelete: (id: string) => void;
  initialId?: string;
  stationId?: number;
  filterName?: string;
  clearFilter: () => void;
}) {
  const initial = items.find((i) => i.id === initialId);
  const [edit, setEdit] = useState<Tracker | null>(initial || null);
  const [values, setValues] = useState<TrackerInput>(
    initial ? existing(initial) : { ...blank(district.id), police_station_id: stationId ?? null },
  );
  const [form, setForm] = useState(Boolean(initial));
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [confirm, setConfirm] = useState<string | null>(null);
  const guide =
    edit?.category === values.category && edit.guide_snapshot
      ? edit.guide_snapshot
      : data.guides.find((g) => g.category === values.category);
  function update<K extends keyof TrackerInput>(key: K, value: TrackerInput[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setNotice("");
  }
  function reset() {
    setEdit(null);
    setValues({ ...blank(district.id), police_station_id: stationId ?? null });
    setForm(false);
    setError("");
    setConfirm(null);
  }
  function open(t: Tracker) {
    setEdit(t);
    setValues(existing(t));
    setForm(true);
    setError("");
    setNotice("");
    setConfirm(null);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const saved = await request<Tracker>(
        edit ? "/api/trackers/" + edit.id : "/api/trackers",
        edit ? "PATCH" : "POST",
        edit ? { revision: edit.updated_at, values } : values,
      );
      onSave(saved);
      reset();
      setNotice("Tracker saved to " + district.name + ".");
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function discard(t: Tracker) {
    setBusy(true);
    setError("");
    try {
      await request("/api/trackers/" + t.id, "DELETE", { revision: t.updated_at });
      onDelete(t.id);
      if (edit?.id === t.id) reset();
      setConfirm(null);
      setNotice("Tracker removed.");
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="drawer-content trackers-panel">
      <section className="office-card form-stack"><h3>What should I do? · কী করবেন?</h3><p>Choose your issue below, read the available official guidance, then save your existing GD, FIR, RTI or other reference for follow-up. This tracker does not file a complaint with any authority.</p><div className="button-row" style={{flexWrap:"wrap"}}><button type="button" className="btn primary" onClick={()=>document.getElementById("district-issue-guide")?.scrollIntoView({block:"start"})}>Choose issue &amp; view steps</button><button type="button" className="btn" onClick={()=>{setEdit(null);setValues({...blank(district.id),police_station_id:stationId??null});setForm(true);setError("");setNotice("");setConfirm(null);document.getElementById("district-issue-guide")?.scrollIntoView({block:"start"})}}>Create tracker</button><a className="btn" href="/documents">Prepare documents</a></div><p>Immediate danger: <a href="tel:112">112</a> · Financial cyber fraud: <a href="tel:1930">1930</a></p></section>
      <div className="section-head">
        <ClipboardList size={17} />
        <h3>My district trackers</h3>
        <span className="count">{items.length}</span>
      </div>
      {filterName && (
        <p className="row-between">
          {filterName} Police Station{" "}
          <button className="text-link" onClick={clearFilter}>
            Show entire district
          </button>
        </p>
      )}
      {items.map((t) => (
        <article key={t.id} className="tracker-card">
          <div className="row-between">
            <strong>{t.title}</strong>
            <TrackerBadge item={t} />
          </div>
          <p>
            {t.reference_number}
            {t.police_station_id
              ? " · " +
                (data.stations.find((s) => s.id === t.police_station_id)?.station_name || "Station")
              : ""}
          </p>
          {t.next_followup_date && (
            <small className="follow-date">
              <CalendarClock size={13} /> Follow up {t.next_followup_date}
            </small>
          )}
          <div className="row-between">
            <button type="button" className="text-link" onClick={() => open(t)}>
              Edit record <ListChecks size={14} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label={"Delete " + t.title}
              onClick={() => setConfirm(t.id)}
            >
              <Trash2 size={14} />
            </button>
          </div>
          <a className="text-link" href={"/drafts/tracker/" + t.id}>Prepare RTI / escalation draft</a>
          {confirm === t.id && (
            <div className="confirm">
              <span>Delete this personal record?</span>
              <button disabled={busy} onClick={() => discard(t)}>
                Delete
              </button>
              <button onClick={() => setConfirm(null)}>Cancel</button>
            </div>
          )}
        </article>
      ))}
      {!items.length && <Empty>No saved trackers for {district.name} yet. Choose an issue and create your first tracker.</Empty>}
      {notice && (
        <p role="status" className="success">
          <Check size={14} />
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div id="district-issue-guide" className="section-head">
        <BookOpenCheck size={17} />
        <h3>{edit ? "Edit tracker" : "What to do"}</h3>
      </div>
      <label>
        Issue type
        <select
          aria-label="Issue type"
          value={values.category}
          onChange={(e) => {
            setValues({
              ...values,
              category: e.target.value as TrackerInput["category"],
              completed_checklist_steps: [],
            });
            setNotice("");
          }}
        >
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      {guide ? (
        <Checklist
          guide={guide}
          selected={values.completed_checklist_steps}
          onChange={(v) => update("completed_checklist_steps", v)}
        />
      ) : (
        <Empty>
          A checklist has yet to be published for this issue. You can still track a reference.
        </Empty>
      )}
      {!form ? (
        <button type="button" className="btn primary" onClick={() => setForm(true)}>
          <Plus size={16} /> Track this on the map
        </button>
      ) : (
        <form className="form-stack tracker-form" onSubmit={save}>
          <h4>{edit ? "Update case record" : "New case record"}</h4>
          <label>
            Title
            <input
              required
              maxLength={200}
              value={values.title}
              placeholder="e.g. RTI application for road works"
              onChange={(e) => update("title", e.target.value)}
            />
          </label>
          <label>
            Reference number
            <input
              required
              maxLength={120}
              value={values.reference_number}
              placeholder="GD, FIR, RTI or docket number"
              onChange={(e) => update("reference_number", e.target.value)}
            />
          </label>
          <label>
            Police station
            <select
              aria-label="Police station"
              value={values.police_station_id ?? ""}
              onChange={(e) => update("police_station_id", Number(e.target.value) || null)}
            >
              <option value="">District only</option>
              {data.stations
                .filter((s) => s.district_id === district.id)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.station_name}
                  </option>
                ))}
            </select>
          </label>
          <div className="form-pair">
            <label>
              Filed on
              <input
                type="date"
                required
                value={values.filed_date}
                onChange={(e) => update("filed_date", e.target.value)}
              />
            </label>
            <label>
              Next follow-up
              <input
                type="date"
                min={values.filed_date}
                value={values.next_followup_date ?? ""}
                onChange={(e) => update("next_followup_date", e.target.value || null)}
              />
            </label>
          </div>
          <label>
            Status
            <select
              aria-label="Status"
              value={values.status}
              onChange={(e) => update("status", e.target.value as Tracker["status"])}
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {statusLabel[s]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Private notes
            <textarea
              maxLength={5000}
              value={values.notes ?? ""}
              onChange={(e) => update("notes", e.target.value)}
            />
          </label>
          <div className="button-row">
            <button className="btn primary" disabled={busy}>
              {busy ? "Saving…" : "Save tracker"}
            </button>
            <button type="button" className="btn" onClick={reset}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
