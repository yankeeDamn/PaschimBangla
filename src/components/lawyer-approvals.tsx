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
      setNotice("Advocate verified. The listing is available in the district atlas.");
      await reload();
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="form-stack">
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
