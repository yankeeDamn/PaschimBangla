"use client";

import { useState } from "react";
import { request, message } from "@/lib/client";
import { ConsultationList } from "./consultation-list";
import { CalendarClock, CircleCheck, CircleHelp, Clock3 } from "lucide-react";
import { LanguageToggle, useLanguagePreference } from "./language-preference";

export function LawyerDashboard({ initialAvailability }: { initialAvailability: boolean }) {
  const { language } = useLanguagePreference();
  const bn = language === "bn";
  const t = (en: string, bengali: string) => bn ? bengali : en;
  const [available, setAvailable] = useState(initialAvailability);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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
    <div className="form-stack" style={{ gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "flex-end" }}><LanguageToggle /></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,210px),1fr))", gap: 12 }}>
        <article style={{ border: "1px solid #d9dfd3", borderRadius: 11, padding: 15, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 36, height: 36, borderRadius: 9, display: "grid", placeItems: "center", background: "#e6efe8", color: "#194e3f" }}><Clock3 size={18}/></span>
            <div><strong style={{ display: "block", fontSize: 13 }}>{t("Availability preference", "উপস্থিতির পছন্দ")}</strong><small style={{ color: "#647469" }}>{t("Private profile setting", "ব্যক্তিগত প্রোফাইল সেটিং")}</small></div>
          </div>
          <button type="button" className="availability-switch" role="switch" aria-label={t("Available now", "এখন উপলব্ধ")} aria-checked={available} disabled={busy} onClick={toggle}>
            <i />{busy ? "Saving…" : available ? "Available" : "Away"}
          </button>
        </article>
        <article style={{ border: "1px solid #d9dfd3", borderRadius: 11, padding: 15, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 36, height: 36, borderRadius: 9, display: "grid", placeItems: "center", background: "#f4ecdf", color: "#80501f" }}><CalendarClock size={18}/></span>
          <div><strong style={{ display: "block", fontSize: 13 }}>{t("Existing consultation records", "আগের পরামর্শের নথি")}</strong><small style={{ color: "#647469" }}>{t("Private account view below", "নিচে ব্যক্তিগত অ্যাকাউন্টে দেখুন")}</small></div>
        </article>
      </div>
      <p role="status" aria-live="polite" style={{ color: error ? "#9c342d" : "#647469", fontSize: 12 }}>{error || (available ? t("Availability preference is set to available.", "উপস্থিতির পছন্দ উপলব্ধ হিসেবে সেট করা হয়েছে।") : t("Availability preference is set to away.", "উপস্থিতির পছন্দ অনুপস্থিত হিসেবে সেট করা হয়েছে।"))}</p>
      <div style={{ borderTop: "1px solid #d9dfd3", paddingTop: 15 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <CircleCheck size={17} color="#27634b"/>
          <h3 style={{ fontSize: 16 }}>{t("Existing requests", "আগের অনুরোধ")}</h3>
        </div>
        <p style={{ color: "#647469", fontSize: 12, marginBottom: 12 }}>{t("This list does not activate public discovery or accept new public bookings.", "এই তালিকা জনসাধারণের জন্য আইনজীবী খোঁজা বা নতুন বুকিং চালু করে না।")}</p>
        <ConsultationList view="lawyer" />
      </div>
      <p style={{ display: "flex", gap: 7, alignItems: "flex-start", color: "#647469", fontSize: 11 }}><CircleHelp size={14}/> {t("Changes are saved to your advocate account. Public discovery and new consultation booking remain disabled.", "পরিবর্তনগুলি আপনার আইনজীবী অ্যাকাউন্টে সংরক্ষিত হয়। সর্বসাধারণের জন্য আইনজীবী খোঁজা ও নতুন পরামর্শ বুকিং বন্ধ রয়েছে।")}</p>
    </div>
  );
}
