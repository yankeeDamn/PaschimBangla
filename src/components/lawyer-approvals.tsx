"use client";
import { useCallback, useEffect, useState } from "react";
import { Check, RefreshCw } from "lucide-react";
import type { Approvals } from "@/lib/lawyer-service";
import { sameAdvocateName } from "@/lib/legal-model";
import { request, message } from "@/lib/client";
import { Empty, OfficialLink } from "./common";
export function LawyerApprovals() {
  const [data, setData] = useState<Approvals | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [filter,setFilter]=useState("ALL");
  const [query,setQuery]=useState("");
  const reload = useCallback(async () => {
    try {
      setData(await request<Approvals>("/api/admin/lawyers"));
      setError("");
    } catch (err) {
      setError(message(err));
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);
  async function approve(e: React.FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    const listing = new FormData(e.currentTarget).get("listing");
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await request("/api/admin/lawyers", "PATCH", {
        applicationId: id,
        listingId: listing === "new" ? null : listing,
      });
      setNotice("Advocate verified. The private profile is available to the authorised account.");
      await reload();
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="form-stack">
      <section className="legal-box form-stack" aria-label="Advocate directory">
        <h2>Advocate Management · আইনজীবী পরিচালনা</h2>
        <p>Private administrator directory. Public discovery remains disabled.</p>
        <div className="button-row" style={{flexWrap:"wrap"}}>{["ALL","PENDING","VERIFIED","UNLINKED"].map(v=><button type="button" key={v} className={"btn"+(filter===v?" primary":"")} aria-pressed={filter===v} onClick={()=>setFilter(v)}>{v==="ALL"?"All advocates":v==="UNLINKED"?"Unlinked profiles":v==="PENDING"?"Pending":"Verified"} ({data?.directory.filter(a=>v==="ALL"||(v==="UNLINKED"?a.status==="VERIFIED"&&!a.userId:a.status===v)).length??0})</button>)}</div>
        <label>Search advocates<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name, district or Bar Council ID"/></label>
        {data?.directory.filter(a=>(filter==="ALL"||(filter==="UNLINKED"?a.status==="VERIFIED"&&!a.userId:a.status===filter))&&[a.fullName,a.district,a.barCouncilId].some(v=>String(v??"").toLowerCase().includes(query.trim().toLowerCase()))).map(a=><details key={a.id} className="office-card"><summary><strong>{a.fullName}</strong> · {a.district} · {a.status} · {a.userId?"Account linked":"Account unlinked"}</summary><dl className="review-facts"><dt>Bar Council ID</dt><dd>{a.barCouncilId||"Not recorded"}</dd><dt>Bar association</dt><dd>{a.barAssociation||"Not recorded"}</dd><dt>Court</dt><dd>{a.courtJurisdiction||"Not recorded"}</dd><dt>Chamber</dt><dd>{a.chamberAddress||"Not recorded"}</dd><dt>Practice areas</dt><dd>{a.practiceAreas.join(" · ")||"Not recorded"}</dd></dl>{!a.userId&&a.status==="VERIFIED"&&<p>To link this profile, the advocate must register using their own identity. Review the matching application below after verifying enrolment.</p>}</details>)}
        {data&& !data.directory.some(a=>(filter==="ALL"||(filter==="UNLINKED"?a.status==="VERIFIED"&&!a.userId:a.status===filter))&&[a.fullName,a.district,a.barCouncilId].some(v=>String(v??"").toLowerCase().includes(query.trim().toLowerCase())))&&<Empty>No matching advocates.</Empty>}
      </section>
      <div className="row-between">
        <h2>Pending applications{data ? " (" + data.pending.length + ")" : ""}</h2>
        <button
          className="icon-btn"
          disabled={busy}
          aria-label="Refresh applications"
          onClick={reload}
        >
          <RefreshCw size={16} />
        </button>
      </div>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="success">
          <Check size={15} />
          {notice}
        </p>
      )}
      {!data && !error && <p role="status">Loading applications…</p>}
      {data?.pending.length === 0 && (
        <Empty>There are no applications awaiting verification.</Empty>
      )}
      {data?.pending.map((app) => {
        const matches = data.unclaimed.filter(
          (l) => l.district === app.district && sameAdvocateName(l.fullName, app.fullName),
        );
        return (
          <form key={app.id} className="legal-box form-stack" onSubmit={(e) => approve(e, app.id)}>
            <div className="row-between">
              <h3>{app.fullName}</h3>
              <span className="legal-status pending">PENDING</span>
            </div>
            <dl className="review-facts">
              <dt>Bar Council ID</dt>
              <dd>{app.barCouncilId}</dd>
              <dt>Account</dt>
              <dd>{app.email}</dd>
              {app.phoneWhatsapp && (
                <>
                  <dt>Phone / WhatsApp</dt>
                  <dd>{app.phoneWhatsapp}</dd>
                </>
              )}
              <dt>Bar association</dt>
              <dd>{app.barAssociation}</dd>
              <dt>Court</dt>
              <dd>{app.courtJurisdiction}</dd>
              <dt>Chamber</dt>
              <dd>
                {[app.chamberAddress, app.subDivision, app.district].filter(Boolean).join(", ")} ·{" "}
                {app.latitude}, {app.longitude}
              </dd>
              <dt>Practice areas</dt>
              <dd>{app.practiceAreas.join(" · ")}</dd>
            </dl>
            {app.portfolioUrl && <OfficialLink href={app.portfolioUrl}>Profile</OfficialLink>}
            {matches.length ? (
              <label>
                Directory listing
                <select name="listing" aria-label="Directory listing" defaultValue="" required>
                  <option value="">Choose the verified identity</option>
                  {matches.map((m) => (
                    <option key={m.id} value={m.id}>
                      Link existing listing · {m.fullName}
                    </option>
                  ))}
                  <option value="new">Different person · create a new listing</option>
                </select>
                <small>
                  Linking gives this account access to requests already sent to the selected
                  listing.
                </small>
              </label>
            ) : (
              <input name="listing" type="hidden" value="new" />
            )}
            <label className="review-confirm">
              <input type="checkbox" required /> I have checked the Bar Council enrolment and the
              applicant’s identity.
            </label>
            <button className="btn primary" disabled={busy}>
              Verify advocate
            </button>
          </form>
        );
      })}
    </div>
  );
}
