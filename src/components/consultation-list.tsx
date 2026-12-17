"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarDays, Paperclip, RefreshCw } from "lucide-react";
import type { ConsultationEntry, ConsultationView } from "@/lib/consultation-service";
import type { ConsultationStatus } from "@/lib/legal-model";
import { request, message } from "@/lib/client";
import { Empty } from "./common";
export function ConsultationList({ view }: { view: ConsultationView }) {
  const url = "/api/consultations?view=" + view;
  const [rows, setRows] = useState<ConsultationEntry[] | null>(null),
    [loadError, setLoadError] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const generation = useRef(0);
  const reload = useCallback(async () => {
    const seq = ++generation.current;
    try {
      const list = await request<ConsultationEntry[]>(url);
      if (seq === generation.current) {
        setRows(list);
        setLoadError("");
      }
    } catch (err) {
      if (seq === generation.current) {
        setRows(null);
        setLoadError(message(err));
      }
    }
  }, [url]);
  useEffect(() => {
    void reload();
    const refresh = () => {
      if (document.visibilityState === "visible") void reload();
    };
    const timer = setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      generation.current++;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [reload]);
  async function change(id: string, status: ConsultationStatus) {
    setBusy(true);
    setError("");
    try {
      await request(url, "PATCH", { id, status });
    } catch (err) {
      setError(message(err));
    } finally {
      await reload();
      setBusy(false);
    }
  }
  return (
    <section className="form-stack" aria-label="Consultations">
      <div className="row-between">
        <h3>{view === "lawyer" ? "Consultation requests" : "My consultations"}</h3>
        <button className="icon-btn" aria-label="Refresh consultations" onClick={reload}>
          <RefreshCw size={16} />
        </button>
      </div>
      {(error || loadError) && (
        <p className="error" role="alert">
          {error || loadError}
        </p>
      )}
      {!rows && !loadError && <p role="status">Loading consultations…</p>}
      {rows?.length === 0 && (
        <Empty>
          {view === "lawyer"
            ? "Your consultation requests will appear here."
            : "Book a consultation from a district’s Verified Lawyers tab."}
        </Empty>
      )}
      {rows?.map((row) => (
        <article key={row.id} className="consultation-card">
          <div className="row-between">
            <h4>{view === "lawyer" ? row.citizenName : row.lawyerName}</h4>
            <span aria-live="polite" className={"legal-status " + row.status.toLowerCase()}>
              {row.status}
            </span>
          </div>
          <p className="consultation-time">
            <CalendarDays size={15} />
            {row.preferredDate} · {row.preferredSlot} IST
          </p>
          <p>{row.caseCategory}</p>
          {row.caseSummary && <p className="case-summary">{row.caseSummary}</p>}
          {row.tracker && (
            <p className="tracker-context">
              <Paperclip size={14} />
              {row.tracker.title} · {row.tracker.reference}
            </p>
          )}
          {(row.status === "REQUESTED" || row.status === "CONFIRMED") && (
            <div className="lawyer-actions">
              {view === "lawyer" && (
                <button
                  className="btn primary"
                  disabled={busy}
                  onClick={() =>
                    change(row.id, row.status === "REQUESTED" ? "CONFIRMED" : "COMPLETED")
                  }
                >
                  {row.status === "REQUESTED" ? "Confirm" : "Mark completed"}
                </button>
              )}
              <button className="btn" disabled={busy} onClick={() => change(row.id, "CANCELLED")}>
                Cancel request
              </button>
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
