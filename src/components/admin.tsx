"use client";
import { useState } from "react";
import {
  BookOpenCheck,
  Building2,
  Check,
  ChevronRight,
  FileUp,
  Landmark,
  Map,
  Pencil,
  Plus,
  Search,
  Scale,
  Shield,
  Trash2,
  UsersRound,
} from "lucide-react";
import type { Directory } from "@/lib/directory";
import { resources, type CurrentUser, type Resource } from "@/lib/model";
import { request, message } from "@/lib/client";
import { Account } from "./account";
import { Brand, Empty } from "./common";
import { AdminEditor, recordLabel, titles, type FormFields } from "./admin-editor";
import { LawyerApprovals } from "./lawyer-approvals";
import { ImportPanel } from "./import-panel";
const icons = {
  state: Landmark,
  districts: Map,
  jurisdictions: Shield,
  stations: Building2,
  mlas: UsersRound,
  guides: BookOpenCheck,
  import: FileUp,
  lawyers: Scale,
};
const sectionTitles = { ...titles, import: "Bulk import", lawyers: "Lawyer Approvals" };
export function Admin({ initial, user }: { initial: Directory; user: CurrentUser }) {
  const [data, setData] = useState(initial),
    [kind, setKind] = useState<Resource | "import" | "lawyers">("districts");
  const [districtId, setDistrictId] = useState(
    initial.districts.find((d) => d.slug === "birbhum")?.id ?? initial.districts[0]?.id ?? 0,
  );
  const [edit, setEdit] = useState<FormFields | null | undefined>(),
    [del, setDel] = useState<FormFields | null>(null),
    [filter, setFilter] = useState("");
  const [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  function change(k: typeof kind) {
    setKind(k);
    setEdit(undefined);
    setDel(null);
    setError("");
    setNotice("");
    setFilter("");
  }
  async function reload() {
    const fresh = await request<Directory>("/api/admin");
    setData(fresh);
    if (!fresh.districts.some((d) => d.id === districtId))
      setDistrictId(fresh.districts[0]?.id ?? 0);
  }
  const scope = ["jurisdictions", "stations", "mlas"].includes(kind);
  const rows: FormFields[] =
    kind === "import" || kind === "lawyers"
      ? []
      : kind === "state"
        ? data.state
          ? [data.state]
          : []
        : data[kind];
  const filtered =
    kind === "import" || kind === "lawyers"
      ? []
      : rows.filter(
          (r) =>
            (!scope || r.district_id === districtId) &&
            String(r[recordLabel[kind]]).toLowerCase().includes(filter.toLowerCase()),
        );
  async function remove() {
    if (!del || kind === "import" || kind === "lawyers") return;
    setBusy(true);
    setError("");
    try {
      await request("/api/admin/" + kind, "DELETE", { id: del.id });
      await reload();
      setDel(null);
      setNotice("Record deleted.");
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="application admin-app">
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <span className="admin-label">
            <Shield size={14} /> Super admin
          </span>
          <Account user={user} />
        </div>
      </header>
      <div className="admin-layout">
        <aside className="admin-nav">
          <span className="eyebrow">Control centre</span>
          <a className="text-link" href="/admin/finance">Payments, subscriptions and audit logs</a>
          <a className="text-link" href="/admin/source-review">Source review queue</a><a className="text-link" href="/admin/privacy">Privacy requests</a>
          <nav aria-label="Administration">
            {[...resources, "import" as const, "lawyers" as const].map((r) => {
              const Icon = icons[r];
              return (
                <button type="button" aria-pressed={kind === r} className={kind === r ? "active" : ""} key={r} onClick={() => change(r)}>
                  <Icon size={17} />
                  {sectionTitles[r]}
                  <ChevronRight size={14} />
                </button>
              );
            })}
          </nav>
        </aside>
        <section className="admin-main">
          <section aria-label="Administration overview" style={{display:"grid",gap:12,marginBottom:20}}>
            <h2>Platform control centre · প্রশাসনিক কেন্দ্র</h2>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,160px),1fr))",gap:10}}>
              {([
                ["districts","District records",data.districts.length],
                ["stations","Police station records",data.stations.length],
                ["mlas","Assembly records",data.mlas.length],
                ["guides","Action guides",data.guides.length],
              ] as const).map(([resource,label,count]) => (
                <button key={resource} type="button" className="btn" onClick={()=>change(resource)} style={{display:"grid",textAlign:"left",padding:14,whiteSpace:"normal"}}>
                  <strong style={{fontSize:24}}>{count}</strong><span>{label}</span>
                </button>
              ))}
            </div>
            <p>Counts reflect loaded directory records, not verification or statewide completeness.</p>
            <div className="button-row" style={{flexWrap:"wrap",gap:8}}>
              <button type="button" className="btn primary" onClick={()=>change("lawyers")}>Advocate approvals &amp; profile linking</button>
              <a className="btn" href="/admin/finance">Payments &amp; audit</a>
              <a className="btn" href="/admin/source-review">Source verification</a>
              <button type="button" className="btn" onClick={()=>change("import")}>Bulk import</button>
            </div>
          </section>
          <div className="workspace-top">
            <div>
              <span className="eyebrow">
                <span className="small-line" /> Directory management
              </span>
              <h1>
                {sectionTitles[kind]}
                <span>.</span>
              </h1>
            </div>
          </div>
          {kind === "lawyers" ? (
            <LawyerApprovals />
          ) : kind === "import" ? (
            <ImportPanel data={data} onDone={reload} />
          ) : (
            <>
              {scope && (
                <label className="scope-select">
                  District
                  <select
                    value={districtId}
                    onChange={(e) => {
                      setDistrictId(Number(e.target.value));
                      setEdit(undefined);
                      setDel(null);
                      setFilter("");
                    }}
                  >
                    {data.districts.map((d) => (
                      <option value={d.id} key={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {edit !== undefined ? (
                <AdminEditor
                  key={kind + "-" + (edit?.id ?? "new")}
                  kind={kind}
                  row={edit ?? undefined}
                  districtId={districtId}
                  data={data}
                  onCancel={() => setEdit(undefined)}
                  onDone={async () => {
                    await reload();
                    setEdit(undefined);
                    setNotice("Record saved.");
                  }}
                />
              ) : (
                <div className="admin-box">
                  <div className="admin-toolbar">
                    <label className="inline-search">
                      <Search size={16} />
                      <input
                        aria-label="Filter records"
                        placeholder="Filter records"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                      />
                    </label>
                    {(kind !== "state" || !data.state) && (
                      <button
                        className="btn primary"
                        onClick={() => {
                          setEdit(null);
                          setNotice("");
                          setError("");
                        }}
                      >
                        <Plus size={15} /> Add record
                      </button>
                    )}
                  </div>
                  {filtered.length === 0 && <Empty>No records match this selection.</Empty>}
                  {filtered.map((r) => (
                    <article key={Number(r.id)} className="master-row">
                      <div className="master-description">
                        <strong>{String(r[recordLabel[kind]])}</strong>
                        <small>
                          {String(
                            r.division ??
                              r.head_designation ??
                              r.officer_in_charge ??
                              r.mla_name ??
                              r.category ??
                              r.chief_minister ??
                              "",
                          )}
                        </small>
                      </div>
                      <div className="mini-actions">
                        <button
                          aria-label={"Edit " + r[recordLabel[kind]]}
                          onClick={() => {
                            setEdit(r);
                            setError("");
                            setNotice("");
                          }}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          aria-label={"Delete " + r[recordLabel[kind]]}
                          onClick={() => {
                            setDel(r);
                            setError("");
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      {kind === "districts" && (
                        <button
                          className="text-link manage-related"
                          onClick={() => {
                            setDistrictId(Number(r.id));
                            change("jurisdictions");
                          }}
                        >
                          Manage police <ChevronRight size={13} />
                        </button>
                      )}
                      {del?.id === r.id && (
                        <div className="confirm">
                          <span>
                            Delete {String(r[recordLabel[kind]])}?{" "}
                            {kind === "districts"
                              ? "Linked directory entries will also be removed."
                              : kind === "jurisdictions"
                                ? "Its stations will also be removed."
                                : ""}
                          </span>
                          <button disabled={busy} onClick={remove}>
                            Delete
                          </button>
                          <button onClick={() => setDel(null)}>Cancel</button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              {notice && (
                <p className="success" role="status">
                  <Check size={15} />
                  {notice}
                </p>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
