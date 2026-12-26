"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ChamberData } from "@/lib/chamber";
import { indiaToday } from "@/lib/model";
import { request, message } from "@/lib/client";
import { ChamberTasks } from "@/components/chamber-tasks";
import { ChamberRecords } from "@/components/chamber-records";
import { LanguageToggle, useLanguagePreference } from "@/components/language-preference";
export function ChamberDesk({ data }: { data: ChamberData }) {
  const { language } = useLanguagePreference();
  const t = (en: string, bn: string) => language === "bn" ? bn : en;
  const router = useRouter(),
    [client, setClient] = useState(""),
    [matter, setMatter] = useState(""),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  const [diaryDate, setDiaryDate] = useState("");
  const [diaryFilter, setDiaryFilter] = useState("upcoming");
  const today = indiaToday();
  const hearings = data.matters.filter(m => m.hearing && m.status === "OPEN").sort((a,b)=>(a.hearing ?? "").localeCompare(b.hearing ?? ""));
  const visibleHearings = hearings.filter(m => (!diaryDate || m.hearing === diaryDate) && (diaryFilter === "all" || (diaryFilter === "upcoming" ? (m.hearing ?? "") >= today : (m.hearing ?? "") < today)));
  const person = data.people.find((v) => v.id === client),
    current = data.matters.find((v) => v.id === matter);
  async function submit(e: React.FormEvent<HTMLFormElement>, action: string) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget),
      val = (k: string) => String(f.get(k) ?? "");
    const payload =
      action === "form"
        ? {
            action,
            fields: val("fields")
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
          }
        : action === "client"
          ? {
              action,
              id: client || undefined,
              name: val("name"),
              phone: val("phone") || null,
              intake: Object.fromEntries(data.fields.map((k, i) => [k, val("field" + i)])),
            }
          : {
              action,
              id: matter || undefined,
              client: val("client"),
              title: val("title"),
              status: val("status"),
              hearing: val("hearing") || null,
              notes: val("notes"),
            };
    setBusy(true);
    try {
      await request("/api/chamber", "POST", payload);
      router.refresh();
      setStatus("Saved.");
    } catch (err) {
      setStatus(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="help-page form-stack bt-workspace-page">
      <div className="row-between" style={{ flexWrap: "wrap" }}><div><a href="/lawyers/dashboard">{t("Advocate dashboard", "আইনজীবী ড্যাশবোর্ড")}</a> · <a href="/chamber/team">{t("Manage chamber team", "চেম্বার টিম পরিচালনা")}</a></div><LanguageToggle compact /></div>
      <h1>{t("Chamber OS · Private chamber", "চেম্বার ওএস · ব্যক্তিগত চেম্বার")}</h1>
      <div className="bt-workspace-shortcuts">
        <a href="/chamber/documents">{t("Document Studio", "নথি স্টুডিও")}</a>
        <a href="/chamber/accounts">{t("Fees & Accounts", "ফি ও হিসাব")}</a>
        <a href="/chamber/notifications">{t("Notifications", "বিজ্ঞপ্তি")}</a>
        <a href="/chamber/assistant">{t("Legal Assistant", "আইনি সহায়ক")}</a>
        <a href="/chamber/reports">{t("Reports & Analytics", "রিপোর্ট ও বিশ্লেষণ")}</a>
        <a href="#chamber-tasks">{t("Daily tasks", "দৈনিক কাজ")}</a>
        <a href="#chamber-hearings">{t("Hearing diary", "শুনানির দিনপঞ্জি")}</a>
        <a href="#chamber-records">{t("Case & client overview", "মামলা ও মক্কেলের সারসংক্ষেপ")}</a>
        <a href="#chamber-clients">{t("Client intake", "মক্কেলের তথ্য")}</a>
        <a href="#chamber-cases">{t("Cases", "মামলা")}</a>
      </div>
      <nav>
        <a href="/api/chamber/logs">{t("Download case log (CSV)", "মামলার তালিকা ডাউনলোড (CSV)")}</a> ·{" "}
        <a href="/purchases">{t("Subscription history", "সাবস্ক্রিপশনের ইতিহাস")}</a>
      </nav>
      <ChamberTasks data={data} />
      <div id="chamber-records">
        <ChamberRecords data={data} onSelectClient={setClient} onSelectCase={setMatter} />
      </div>
      <section id="chamber-hearings" className="office-card form-stack">
        <h2>{t("Hearing diary", "শুনানির দিনপঞ্জি")}</h2>
        <p>{hearings.filter(m => m.hearing === today).length} today · {hearings.filter(m => (m.hearing ?? "") < today).length} past hearing dates to review</p>
        <label>{t("Hearing period", "শুনানির সময়কাল")}<select value={diaryFilter} onChange={e=>setDiaryFilter(e.target.value)}><option value="upcoming">{t("Upcoming (including today)", "আসন্ন (আজসহ)")}</option><option value="past">{t("Past dates to review", "পর্যালোচনার জন্য অতীতের তারিখ")}</option><option value="all">{t("All open cases", "সব চলমান মামলা")}</option></select></label>
        <label>{t("Specific date", "নির্দিষ্ট তারিখ")}<input type="date" value={diaryDate} onChange={e=>{setDiaryDate(e.target.value);setDiaryFilter("all");}} /></label>
        <button type="button" onClick={()=>setDiaryDate("")}>{t("Clear date filter", "তারিখের ফিল্টার মুছুন")}</button>
        {!visibleHearings.length && <p>{t("No hearings match this selection.", "এই নির্বাচনের সঙ্গে কোনও শুনানি মেলেনি।")}</p>}
        {visibleHearings.map(m=><p key={m.id}><time>{m.hearing}</time> · <button type="button" onClick={()=>{setMatter(m.id);document.getElementById("chamber-cases")?.scrollIntoView({block:"start"});}}>{m.title}</button></p>)}
      </section>
      <details className="office-card">
        <summary>{t("Customize client intake", "মক্কেলের তথ্যের ফর্ম সাজান")}</summary>
        <form className="form-stack" onSubmit={(e) => submit(e, "form")}>
          <label>{t("Questions, one per line", "প্রতি লাইনে একটি প্রশ্ন")}<textarea name="fields" defaultValue={data.fields.join("\n")} /></label>
          <button disabled={busy}>{t("Save form", "ফর্ম সংরক্ষণ করুন")}</button>
        </form>
      </details>
      <section id="chamber-clients" className="office-card form-stack">
        <h2>{t("Client intake", "মক্কেলের তথ্য")}</h2>
        <p>Collect only necessary information. Explain the purpose to the client before recording personal data. <a href="/privacy">Privacy notice</a></p>
        <label>{t("Client record", "মক্কেলের নথি")}<select value={client} onChange={(e) => setClient(e.target.value)}>
          <option value="">{t("New client", "নতুন মক্কেল")}</option>
          {data.people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select></label>
        <form key={client} className="form-stack" onSubmit={(e) => submit(e, "client")}>
          <label>{t("Client name", "মক্কেলের নাম")}<input name="name" required maxLength={100} defaultValue={person?.name} /></label>
          <label>{t("Indian mobile (optional)", "ভারতীয় মোবাইল (ঐচ্ছিক)")}<input type="tel" name="phone" pattern="[0-9]{10}" defaultValue={person?.phone ?? ""} /></label>
          {data.fields.map((k, i) => <label key={k}>{k}<input name={"field" + i} maxLength={500} defaultValue={person?.intake[k] ?? ""} /></label>)}
          <button disabled={busy}>{t("Save client", "মক্কেলের তথ্য সংরক্ষণ")}</button>
        </form>
        {person?.phone && <a href={"https://wa.me/91" + person.phone + "?text=" + encodeURIComponent("Please contact the chamber about your appointment.")} target="_blank" rel="noreferrer">Open WhatsApp reminder</a>}
      </section>
      <section id="chamber-cases" className="office-card form-stack">
        <h2>{t("Cases", "মামলা")}</h2>
        <label>{t("Case record", "মামলার নথি")}<select value={matter} onChange={(e) => setMatter(e.target.value)}>
          <option value="">{t("New case", "নতুন মামলা")}</option>
          {data.matters.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
        </select></label>
        <form key={matter} className="form-stack" onSubmit={(e) => submit(e, "case")}>
          <label>{t("Client", "মক্কেল")}<select name="client" required defaultValue={current?.client ?? ""}>
            <option value="">{t("Select client", "মক্কেল নির্বাচন করুন")}</option>
            {data.people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select></label>
          <label>{t("Case title", "মামলার শিরোনাম")}<input name="title" required maxLength={100} defaultValue={current?.title} /></label>
          <label>{t("Status", "অবস্থা")}<select name="status" defaultValue={current?.status}><option>OPEN</option><option>CLOSED</option></select></label>
          <label>{t("Next hearing", "পরবর্তী শুনানি")}<input type="date" name="hearing" defaultValue={current?.hearing ?? ""} /></label>
          <label>{t("Case notes", "মামলার নোট")}<textarea name="notes" maxLength={5000} defaultValue={current?.notes} /></label>
          <button disabled={busy}>{t("Save case", "মামলার তথ্য সংরক্ষণ")}</button>
        </form>
      </section>
      <p role="status">{status}</p>
    </main>
  );
}
