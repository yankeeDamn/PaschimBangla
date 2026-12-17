"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CalendarDays, Check, MapPin, Scale, X } from "lucide-react";
import type { DirectoryLawyer } from "@/lib/lawyer-service";
import type { Tracker } from "@/lib/directory";
import { caseCategories, consultationSlots, futureSlot } from "@/lib/legal-model";
import { indiaToday } from "@/lib/model";
import { request, message } from "@/lib/client";
import { Empty } from "./common";
export function LawyerCards({
  rows,
  district,
  matched,
}: {
  rows: DirectoryLawyer[];
  district: string;
  matched?: string;
}) {
  const active = useRef<HTMLElement>(null);
  useEffect(() => {
    const card = active.current,
      drawer = card?.closest<HTMLElement>(".drawer-scroll");
    if (card && drawer)
      drawer.scrollTop +=
        card.getBoundingClientRect().top - drawer.getBoundingClientRect().top - 12;
  }, [matched]);
  return (
    <div className="drawer-content lawyer-list">
      <p className="form-hint">Advocate discovery and new bookings are paused pending independent professional review. For legal aid, visit the official NALSA website.</p>
      {!rows.length && <Empty>Public advocate discovery is currently paused in {district}. <a href="https://nalsa.gov.in/" target="_blank" rel="noopener noreferrer">Official legal aid (NALSA)</a></Empty>}
      {rows.map((row) => (
        <article
          className={"lawyer-card" + (row.id === matched ? " matched" : "")}
          key={row.id}
          ref={row.id === matched ? active : undefined}
        >
          <div className="lawyer-head">
            <span className="scale-medallion">
              <Scale size={23} />
            </span>
            <div>
              <h3>{row.fullName}</h3>
              <small>{row.barAssociation}</small>
            </div>
          </div>
          <div className="lawyer-meta">
            <span>
              <Check size={13} /> Verified
            </span>
            {row.isAvailableNow && <span>● Available now</span>}
          </div>
          <p className="court-line">
            <MapPin size={16} />
            <span>
              {row.courtJurisdiction}
              <small>{[row.subDivision, row.district].filter(Boolean).join(" · ")}</small>
            </span>
          </p>
          {row.chamberAddress && <p>{row.chamberAddress}</p>}
          <ul className="practice-chips" aria-label="Practice areas">
            {row.practiceAreas.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
          {row.consultationFeeInr !== null && (
            <p>Consultation fee · ₹{row.consultationFeeInr.toLocaleString("en-IN")}</p>
          )}
          <div className="lawyer-actions">
            {row.portfolioUrl && (
              <a className="btn" href={row.portfolioUrl} target="_blank" rel="noopener noreferrer">
                Profile <ArrowUpRight size={15} />
              </a>
            )}

          </div>
        </article>
      ))}
    </div>
  );
}
export function BookingDialog({
  lawyer,
  trackers,
  onClose,
  onBooked,
}: {
  lawyer: DirectoryLawyer;
  trackers: Tracker[];
  onClose: () => void;
  onBooked: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [date, setDate] = useState(""),
    [slot, setSlot] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await request("/api/consultations", "POST", {
        lawyerId: lawyer.id,
        trackerId: f.get("trackerId") || null,
        caseCategory: f.get("category"),
        preferredDate: date,
        preferredSlot: slot,
        caseSummary: f.get("summary") || null,
      });
      onBooked();
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  }
  return (
    <dialog
      className="booking-dialog"
      ref={ref}
      aria-labelledby="booking-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="booking-body">
        <div className="row-between">
          <span className="eyebrow">
            <Scale size={14} /> Legal consultation
          </span>
          <button className="icon-btn" disabled={busy} aria-label="Close booking" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <h2 id="booking-title">Book Consultation</h2>
        <p className="booking-with">
          {lawyer.fullName}
          <small>{lawyer.courtJurisdiction}</small>
        </p>
        <form className="form-stack" onSubmit={submit}>
          <div className="legal-field-pair">
            <label>
              Preferred date
              <input
                type="date"
                required
                min={indiaToday()}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setSlot("");
                }}
              />
            </label>
            <label>
              Time slot (IST)
              <select
                required
                aria-label="Time slot (IST)"
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
              >
                <option value="">Choose a time</option>
                {consultationSlots.map((s) => (
                  <option key={s} disabled={!!date && !futureSlot(date, s)}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Case category
            <select name="category" aria-label="Case category" required defaultValue="">
              <option value="">Choose a category</option>
              {caseCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Attach a tracker (optional)
            <select name="trackerId" aria-label="Attach a tracker" defaultValue="">
              <option value="">No tracker attached</option>
              {trackers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} · {t.reference_number}
                </option>
              ))}
            </select>
            <small>The advocate will see the selected tracker’s title and reference number.</small>
          </label>
          <label>
            Case summary (optional)
            <textarea name="summary" rows={3} maxLength={2000} />
          </label>
          <p className="form-hint">
            Your advocate will review the preferred time. Follow the request in My trackers.
          </p>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="btn primary" disabled={busy}>
            {busy ? "Sending request…" : "Request consultation"}
          </button>
        </form>
      </div>
    </dialog>
  );
}
