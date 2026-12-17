"use client";
import { useState } from "react";
import { request, message } from "@/lib/client";
import { ConsultationList } from "./consultation-list";
export function LawyerDashboard({ initialAvailability }: { initialAvailability: boolean }) {
  const [available, setAvailable] = useState(initialAvailability),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function toggle() {
    setBusy(true);
    setError("");
    try {
      const row = await request<{ isAvailableNow: boolean }>("/api/lawyers/availability", "PATCH", {
        isAvailableNow: !available,
      });
      setAvailable(row.isAvailableNow);
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="form-stack">
      <section className="legal-box">
        <div className="row-between">
          <div>
            <h2>Chamber availability</h2>
            <small>Citizens can request a future appointment at any time.</small>
          </div>
          <button
            className="availability-switch"
            role="switch"
            aria-label="Available now"
            aria-checked={available}
            disabled={busy}
            onClick={toggle}
          >
            <i />
            {available ? "Available now" : "Away"}
          </button>
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </section>
      <section className="legal-box">
        <ConsultationList view="lawyer" />
      </section>
    </div>
  );
}
