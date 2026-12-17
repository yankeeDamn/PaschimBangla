"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, MapPin } from "lucide-react";
import { request, message } from "@/lib/client";
import { DistrictMap, type MapFocus } from "./map";
export function LawyerRegistration({
  districts,
  name,
}: {
  districts: { name: string; key: string }[];
  name: string;
}) {
  const [district, setDistrict] = useState(""),
    [lat, setLat] = useState(""),
    [lon, setLon] = useState("");
  const [focus, setFocus] = useState<MapFocus>(),
    [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false),
    [error, setError] = useState("");
  const selected = districts.find((d) => d.name === district);
  function choose(key: string) {
    const d = districts.find((d) => d.key === key);
    if (!d) return;
    setDistrict(d.name);
    setFocus((f) => ({ key, serial: (f?.serial ?? 0) + 1 }));
    if (d.name !== district) {
      setLat("");
      setLon("");
    }
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget),
      value = (key: string) => String(form.get(key) ?? "").trim();
    setBusy(true);
    setError("");
    try {
      await request("/api/lawyers", "POST", {
        fullName: value("fullName"),
        barCouncilId: value("barCouncilId"),
        barAssociation: value("barAssociation"),
        courtJurisdiction: value("courtJurisdiction"),
        practiceAreas: value("practiceAreas")
          .split(/[,\n]/)
          .map((s) => s.trim())
          .filter(Boolean),
        district,
        subDivision: value("subDivision") || null,
        chamberAddress: value("chamberAddress") || null,
        latitude: Number(lat),
        longitude: Number(lon),
        portfolioUrl: value("portfolioUrl") || null,
        consultationFeeInr: value("fee") ? Number(value("fee")) : null,
        phoneWhatsapp: value("phone") || null,
      });
      setSent(true);
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  if (sent)
    return (
      <section className="legal-box form-stack" role="status">
        <h2>
          <Check size={20} /> Application received
        </h2>
        <p>Your enrolment is pending Super Admin review. Return here to check its status.</p>
        <Link className="text-link" href="/dashboard">
          Back to the district atlas
        </Link>
      </section>
    );
  return (
    <form className="registration-grid" onSubmit={submit}>
      <section className="legal-box form-stack">
        <h2>Advocate details</h2>
        <label>
          Full name
          <input
            name="fullName"
            required
            minLength={2}
            maxLength={160}
            defaultValue={name}
            autoComplete="name"
          />
        </label>
        <label>
          Bar Council ID
          <input name="barCouncilId" required minLength={3} maxLength={80} />
        </label>
        <label>
          Bar association
          <input name="barAssociation" required minLength={2} maxLength={160} />
        </label>
        <label>
          Court jurisdiction
          <input name="courtJurisdiction" required minLength={2} maxLength={160} />
        </label>
        <label>
          Practice areas
          <textarea name="practiceAreas" rows={2} required maxLength={1210} />
          <small>Separate areas with commas or enter one per line.</small>
        </label>
        <label>
          Portfolio URL (optional)
          <input type="url" name="portfolioUrl" maxLength={1500} placeholder="https://" />
        </label>
        <div className="legal-field-pair">
          <label>
            Consultation fee in ₹ (optional)
            <input type="number" name="fee" min="0" max="2147483647" step="1" />
          </label>
          <label>
            Phone / WhatsApp (optional)
            <input type="tel" name="phone" maxLength={20} autoComplete="tel" />
          </label>
        </div>
      </section>
      <section className="legal-box form-stack">
        <h2>
          <MapPin size={21} /> Chamber location
        </h2>
        <label>
          District
          <select
            value={selected?.key ?? ""}
            required
            aria-label="District"
            onChange={(e) => choose(e.target.value)}
          >
            <option value="" disabled>
              Choose a district
            </option>
            {districts.map((d) => (
              <option key={d.key} value={d.key}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <p className="form-hint">
          Click your chamber on the map, or enter its coordinates below. The pin will appear in the
          verified directory.
        </p>
        <div className="chamber-map">
          <DistrictMap
            available={districts.map((d) => d.key)}
            selected={selected?.key}
            focus={focus}
            onSelect={choose}
            pickedPoint={lat && lon ? { latitude: Number(lat), longitude: Number(lon) } : undefined}
            onPickPoint={(key, p) => {
              if (selected?.key !== key) choose(key);
              setLat(p.latitude.toFixed(5));
              setLon(p.longitude.toFixed(5));
            }}
          />
        </div>
        <div className="legal-field-pair">
          <label>
            Latitude
            <input
              type="number"
              step="any"
              required
              min="-90"
              max="90"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
            />
          </label>
          <label>
            Longitude
            <input
              type="number"
              step="any"
              required
              min="-180"
              max="180"
              value={lon}
              onChange={(e) => setLon(e.target.value)}
            />
          </label>
        </div>
        <label>
          Subdivision (optional)
          <input name="subDivision" maxLength={300} />
        </label>
        <label>
          Chamber address (optional)
          <input name="chamberAddress" maxLength={300} />
        </label>
      </section>
      <div className="application-submit">
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="btn primary" disabled={busy}>
          {busy ? "Submitting…" : "Submit for verification"}
        </button>
      </div>
    </form>
  );
}
