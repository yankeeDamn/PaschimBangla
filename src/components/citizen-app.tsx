"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, CirclePlus, House, LayoutGrid, List, ShieldCheck, Megaphone } from "lucide-react";
import { GrievanceComposer } from "./grievance-composer";
import { districtSeed } from "@/data/districts";
import type { CurrentUser } from "@/lib/model";
import { Account } from "./account";
import { birbhumPoliceStations, controlRoomPhones } from "@/data/birbhum-police";
import { districtNamesBn, helplines, issues, safetyTips, services, type Pair } from "@/data/citizen-content";
import { complaintLetter, readCases, type Lang, type SavedCase } from "@/lib/citizen";
import { request, message } from "@/lib/client";
import { useLanguagePreference } from "./language-preference";

const storageKey = "banglatrack-citizen-v1";
const tabs = [
  { id: "home", Icon: House, label: ["Home", "হোম"] },
  { id: "services", Icon: LayoutGrid, label: ["Services", "পরিষেবা"] },
  { id: "report", Icon: CirclePlus, label: ["Report", "জানান"] },
  { id: "safety", Icon: ShieldCheck, label: ["Safety", "নিরাপত্তা"] },
  { id: "cases", Icon: List, label: ["Cases", "অভিযোগ"] },
  { id: "escalate", Icon: Megaphone, label: ["Escalate", "জনস্বার্থে জানান"] },
] as const;
type Tab = (typeof tabs)[number]["id"];
const statuses: Pair[] = [["Draft", "খসড়া"], ["Submitted", "জমা দেওয়া"], ["Follow up", "খোঁজ নিন"], ["Resolved", "মিটে গেছে"]];
const emptyDraft = { issue: 0, step: 0, ticks: [] as number[], name: "", place: "", details: "", reference: "", followUp: "" };
const localStations = ["Suri", "Bolpur", "Rampurhat"];

function Alpona() {
  return (
    <svg className="alpona" viewBox="-100 -100 200 200" fill="none" stroke="#fff" strokeWidth="2" aria-hidden="true">
      <circle r="22" />
      <circle r="62" strokeDasharray="2 7" />
      <circle r="92" />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 30})`}>
          <path d="M0-22C16-38 14-52 0-60C-14-52-16-38 0-22" />
          <path d="M0-66q10 10 0 22q-10-12 0-22M-12-86q12-14 24 0" />
          <circle cy="-78" r="3" />
        </g>
      ))}
    </svg>
  );
}

export function CitizenApp({
  user = null,
  advocateVerified = false,
}: {
  user?: CurrentUser | null;
  advocateVerified?: boolean;
}) {
  const { language: sharedLanguage, changeLanguage } = useLanguagePreference();
  const [lang, setLang] = useState<Lang>("en");
  const [big, setBig] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [district, setDistrict] = useState("Birbhum");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState(emptyDraft);
  const [letter, setLetter] = useState("");
  const [copied, setCopied] = useState("");
  const [cases, setCases] = useState<SavedCase[]>([]);
  const [deviceCases, setDeviceCases] = useState<SavedCase[]>([]);
  const [accountReady, setAccountReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [caseError, setCaseError] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loaded, setLoaded] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  const say = (p: Pair) => p[lang === "bn" ? 1 : 0];
  const districtName = (name: string) => t(name, districtNamesBn[name]);

  useEffect(() => {
    let active = true;
    let localCases: SavedCase[] = [];
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      const shared = localStorage.getItem("banglatrack-language");
      const initialLanguage = shared === "bn" || shared === "en" ? shared : saved.lang === "bn" ? "bn" : "en";
      setLang(initialLanguage);
      changeLanguage(initialLanguage);
      if (saved.big === true) setBig(true);
      if (districtNamesBn[saved.district]) setDistrict(saved.district);
      localCases = readCases(saved.cases, issues.length);
    } catch {}
    setDeviceCases(localCases);
    if (user) {
      // Keep shared-device records hidden until the signed-in owner explicitly imports them.
      void request<SavedCase[]>("/api/citizen/cases").then((remote) => {
        if (active) setCases(readCases(remote, issues.length));
      }).catch((error) => {
        if (active) setCaseError(message(error));
      }).finally(() => {
        if (active) { setAccountReady(true); setLoaded(true); }
      });
    } else {
      setCases(localCases);
      setAccountReady(true);
      setLoaded(true);
    }
    return () => { active = false; };
  }, [user?.id, changeLanguage]);
  useEffect(() => { if (loaded && sharedLanguage !== lang) setLang(sharedLanguage); }, [sharedLanguage, loaded, lang]);

  // Guest cases remain local; signed-in account cases are stored on the server.
  useEffect(() => {
    if (!loaded || user) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ lang, big, district, cases }));
    } catch {}
  }, [loaded, lang, big, district, cases, user]);

  function go(next: Tab) {
    if (next === "report" && letter) {
      setLetter("");
      setDraft(emptyDraft);
    }
    setCopied("");
    setConfirm("");
    setTab(next);
    window.scrollTo(0, 0);
  }
  function step(next: number) {
    setDraft((d) => ({ ...d, step: next }));
    window.scrollTo(0, 0);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setCaseError("");
    const issue = issues[draft.issue];
    const nextCase = {
      id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
      issue: draft.issue,
      title: say(issue.title) + " · " + draft.place,
      reference: draft.reference,
      followUp: draft.followUp,
      status: draft.reference ? 1 : 0,
    };
    if (user) {
      try {
        const saved = await request<SavedCase[]>("/api/citizen/cases", "POST", { cases: [nextCase] });
        setCases(readCases(saved, issues.length));
      } catch (error) {
        setCaseError(message(error));
        return;
      }
    } else {
      setCases((list) => [nextCase, ...list]);
    }
    setLetter(complaintLetter(lang, {
      subject: say(issue.title),
      place: draft.place,
      district: districtName(district),
      details: draft.details,
      name: draft.name,
    }));
    window.scrollTo(0, 0);
  }
  async function importDeviceCases() {
    if (!user || !deviceCases.length) return;
    setSyncing(true);
    setCaseError("");
    try {
      const merged = [...cases];
      for (const local of deviceCases) {
        if (!merged.some((item) => item.id === local.id)) merged.push(local);
      }
      let saved: SavedCase[] = cases;
      for (let offset = 0; offset < merged.length; offset += 100) {
        saved = await request<SavedCase[]>("/api/citizen/cases", "POST", { cases: merged.slice(offset, offset + 100) });
      }
      setCases(readCases(saved, issues.length));
      setDeviceCases([]);
      const stored = JSON.parse(localStorage.getItem(storageKey) || "{}");
      localStorage.setItem(storageKey, JSON.stringify({ ...stored, cases: [] }));
    } catch (error) {
      setCaseError(message(error));
    } finally {
      setSyncing(false);
    }
  }
  async function updateCase(next: SavedCase[]) {
    setCaseError("");
    if (!user) { setCases(next); return; }
    const changed = next.find((item) => {
      const old = cases.find((existing) => existing.id === item.id);
      return old && (old.status !== item.status || old.title !== item.title || old.reference !== item.reference || old.followUp !== item.followUp);
    });
    if (!changed) return;
    try {
      const saved = await request<SavedCase[]>("/api/citizen/cases", "POST", { cases: [changed] });
      setCases(readCases(saved, issues.length));
    } catch (error) {
      setCaseError(message(error));
    }
  }
  async function deleteCase(id: string) {
    setCaseError("");
    if (!user) { setCases(cases.filter((item) => item.id !== id)); return; }
    try {
      await request<{ deleted: boolean }>("/api/citizen/cases", "DELETE", { ids: [id] });
      setCases(cases.filter((item) => item.id !== id));
    } catch (error) {
      setCaseError(message(error));
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(letter);
      setCopied(t("Copied ✓", "কপি হয়েছে ✓"));
    } catch {
      setCopied(t("Select the text and copy it", "লেখাটি বেছে কপি করুন"));
    }
  }
  const field = (key: "name" | "place" | "reference" | "followUp", label: string, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="field">
      {label}
      <input value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} {...extra} />
    </label>
  );
  const phone = (number: string, label: string) => (
    <a key={number} className="card row" href={"tel:" + number.replace(/-/g, "")}>
      <span>{label}</span>
      <span className="num">{number}</span>
    </a>
  );

  const issue = issues[draft.issue];
  const found = [
    {
      title: [district + " district portal", districtNamesBn[district] + " জেলার পোর্টাল"] as const,
      detail: ["District offices and notices", "জেলা অফিস ও বিজ্ঞপ্তি"] as const,
      link: districtSeed.find((d) => d.name === district)!.official_portal_url,
    },
    ...services,
  ].filter((s) => [...s.title, ...s.detail].join(" ").toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className={big ? "citizen big" : "citizen"} lang={lang}>
      <div className="app">
        <header className="top">
          <Link className="logo" href="/">Bangla<b>Track</b></Link>
          <div className="citizen-account-actions">
            {user ? (
              <>
                <Link className="chip" href="/dashboard">{t("My account", "আমার অ্যাকাউন্ট")}</Link>
                {advocateVerified && <Link className="chip" href="/lawyers/dashboard">{t("Advocate", "আইনজীবী")}</Link>}
                <Account user={user} />
              </>
            ) : (
              <Link className="chip" href="/login?next=%2Fcitizen">{t("Sign in", "সাইন ইন")}</Link>
            )}
          </div>
          <button type="button" className="chip" onClick={() => { const next = lang === "en" ? "bn" : "en"; setLang(next); changeLanguage(next); }}>{t("বাংলা", "English")}</button>
          <button type="button" className="chip" aria-label={t("Larger text", "বড় লেখা")} aria-pressed={big} onClick={() => setBig(!big)}>A+</button>
        </header>
        <main className="screen" key={tab + draft.step + (letter ? "done" : "")}>
          {tab === "home" && (<>
            <section className="hero">
              <Alpona />
              <h1>{t("How can we help today?", "আজ কীভাবে সাহায্য করতে পারি?")}</h1>
              <p>{t("Services, complaints and help in one place.", "পরিষেবা, অভিযোগ ও সাহায্য এক জায়গায়।")}</p>
              <select aria-label={t("District", "জেলা")} value={district} onChange={(e) => setDistrict(e.target.value)}>
                {districtSeed.map((d) => <option key={d.name} value={d.name}>{districtName(d.name)}</option>)}
              </select>
            </section>
            <button type="button" className="sos" onClick={() => sheet.current?.showModal()}>
              <span className="dot">SOS</span>
              <span><b>{t("Emergency help", "জরুরি সাহায্য")}</b><br />{t("Police, fire, ambulance: 112", "পুলিশ, দমকল, অ্যাম্বুলেন্স: ১১২")}</span>
            </button>
            <div className="tiles">
              {([
                ["report", CirclePlus, ["Report a problem", "সমস্যা জানান"]],
                ["services", LayoutGrid, ["Find a service", "পরিষেবা খুঁজুন"]],
                ["cases", List, ["My cases", "আমার অভিযোগ"]],
                ["safety", Bell, ["Safety tips", "নিরাপত্তা পরামর্শ"]],
              ] as const).map(([id, Icon, label]) => (
                <button type="button" key={id} className="tile" onClick={() => go(id)}>
                  <Icon aria-hidden="true" />
                  <strong>{say(label)}</strong>
                </button>
              ))}
            </div>
            <p className="foot">{t("Independent civic app. Not a government service.", "স্বাধীন নাগরিক অ্যাপ। সরকারি পরিষেবা নয়।")} <Link href="/privacy">{t("Privacy", "গোপনীয়তা")}</Link></p>
          </>)}

          {tab === "services" && (<>
            <h2>{t("Public services", "সরকারি পরিষেবা")}</h2>
            <input className="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Search: certificate, land…", "খুঁজুন: সার্টিফিকেট, জমি…")} aria-label={t("Search services", "পরিষেবা খুঁজুন")} />
            <div className="list">
              {found.map((s) => (
                <a key={s.link} className="card row" href={s.link} target="_blank" rel="noreferrer">
                  <span><b>{say(s.title)}</b><span className="muted">{say(s.detail)}</span></span>
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
              {!found.length && <p className="card muted">{t("No match. Try a shorter word.", "কিছু মেলেনি। ছোট শব্দ লিখুন।")}</p>}
            </div>
          </>)}

          {tab === "report" && letter && (<>
            <h2 className="center">{t("Saved to My cases", "আমার অভিযোগে রাখা হল")}</h2>
            <p className="card">{t("Nothing has been sent to any office. Copy the text below and submit it yourself.", "কোনও অফিসে কিছু পাঠানো হয়নি। নিচের লেখাটি কপি করে নিজে জমা দিন।")}</p>
            <label className="field">{t("Your complaint text", "আপনার অভিযোগপত্র")}<textarea rows={9} readOnly value={letter} /></label>
            <button type="button" className="btn" onClick={copy}>{copied || t("Copy text", "লেখা কপি করুন")}</button>
            <button type="button" className="btn alt" onClick={() => go("cases")}>{t("See my cases", "আমার অভিযোগ দেখুন")}</button>
          </>)}

          {tab === "report" && !letter && (<>
            <h2>{t("Report a problem", "সমস্যা জানান")}</h2>
            {caseError && <p className="card" role="alert">{caseError}</p>}
            <div className="bar" role="progressbar" aria-label={t("Step", "ধাপ")} aria-valuemin={1} aria-valuemax={3} aria-valuenow={draft.step + 1}><i style={{ width: ((draft.step + 1) / 3) * 100 + "%" }} /></div>
            {draft.step === 0 && (
              <div className="list">
                {issues.map((c, i) => (
                  <button type="button" key={c.title[0]} className="card row" onClick={() => setDraft({ ...draft, issue: i, step: 1, ticks: draft.issue === i ? draft.ticks : [] })}>
                    <b>{say(c.title)}</b><span aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
            )}
            {draft.step === 1 && (<>
              <div className="card">
                <h3>{t("Keep these ready", "এগুলি হাতে রাখুন")}</h3>
                <ul>{issue.documents.map((d) => <li key={d[0]}>{say(d)}</li>)}</ul>
              </div>
              <div className="card list">
                {issue.steps.map((s, i) => (
                  <label key={s[0]} className="step">
                    <input type="checkbox" checked={draft.ticks.includes(i)} onChange={(e) => setDraft({ ...draft, ticks: e.target.checked ? [...draft.ticks, i] : draft.ticks.filter((n) => n !== i) })} />
                    <span>{say(s)}</span>
                  </label>
                ))}
                {issue.link && <a href={issue.link} target="_blank" rel="noreferrer">{t("Open official site", "সরকারি সাইট খুলুন")} ↗</a>}
              </div>
              <div className="pair">
                <button type="button" className="btn alt" onClick={() => step(0)}>{t("Back", "ফিরে যান")}</button>
                <button type="button" className="btn" onClick={() => step(2)}>{t("Next", "পরের ধাপ")}</button>
              </div>
            </>)}
            {draft.step === 2 && (
              <form className="list" onSubmit={save}>
                {field("name", t("Your name", "আপনার নাম"), { maxLength: 100 })}
                {field("place", t("Place and landmark", "জায়গা ও কাছের চিহ্ন"), { required: true, maxLength: 200 })}
                <label className="field">{t("What happened?", "কী হয়েছে?")}<textarea rows={4} required maxLength={2000} value={draft.details} onChange={(e) => setDraft({ ...draft, details: e.target.value })} /></label>
                {field("reference", t("Reference number, if you have one", "রেফারেন্স নম্বর, থাকলে"), { maxLength: 120 })}
                {field("followUp", t("Follow-up date", "খোঁজ নেওয়ার তারিখ"), { type: "date" })}
                <div className="pair">
                  <button type="button" className="btn alt" onClick={() => step(1)}>{t("Back", "ফিরে যান")}</button>
                  <button className="btn">{t("Save case", "সংরক্ষণ করুন")}</button>
                </div>
              </form>
            )}
          </>)}

          {tab === "escalate" && (<>
            <h2>{t("Public grievance & escalation", "জনস্বার্থে অভিযোগ ও সমাধানের আবেদন")}</h2>
            <p className="card muted">{t("Write your concern, review the post and choose where to share it. BanglaTrack does not publish automatically or submit a formal government complaint.", "আপনার সমস্যা লিখুন, পোস্ট দেখে নিন এবং কোথায় শেয়ার করবেন বেছে নিন। BanglaTrack নিজে থেকে পোস্ট প্রকাশ বা সরকারি অভিযোগ জমা দেয় না।")}</p>
            <GrievanceComposer />
          </>)}

          {tab === "safety" && (<>
            <h2>{t("Safety tips", "নিরাপত্তা পরামর্শ")}</h2>
            <div className="list">
              {safetyTips.map((tip) => <article key={tip.title[0]} className="card"><h3>{say(tip.title)}</h3><p className="muted">{say(tip.detail)}</p></article>)}
            </div>
          </>)}

          {tab === "cases" && (<>
            <h2>{t("My cases", "আমার অভিযোগ")}</h2>
            <p className="muted">{user ? t("Your cases are private to your BanglaTrack account.", "আপনার অভিযোগ আপনার অ্যাকাউন্টে ব্যক্তিগতভাবে সংরক্ষিত।") : t("Saved on this device only. Sign in to keep your cases across devices.", "শুধু এই ডিভাইসে থাকে। একাধিক ডিভাইসে রাখতে সাইন ইন করুন।")} {!user && <Link href="/login?next=%2Fcitizen">{t("Sign in", "সাইন ইন")}</Link>}</p>
            {caseError && <p className="card" role="alert">{caseError}</p>}
            {user && deviceCases.length > 0 && accountReady && (
              <section className="card list" aria-label={t("Device case import", "ডিভাইসের অভিযোগ স্থানান্তর")}>
                <b>{t("Cases found on this device", "এই ডিভাইসে অভিযোগ পাওয়া গেছে")}</b>
                <p className="muted">{t("Review these device cases before importing. Only case titles, issue type, reference number, follow-up date and status are copied. Complaint letter text and personal narrative are not stored.", "স্থানান্তরের আগে ডিভাইসের অভিযোগগুলি দেখে নিন। শুধু শিরোনাম, সমস্যার ধরন, রেফারেন্স, পরবর্তী তারিখ ও অবস্থা কপি হবে। অভিযোগের সম্পূর্ণ লেখা বা ব্যক্তিগত বিবরণ সংরক্ষিত হবে না।")}</p>
                <ul>{deviceCases.slice(0, 5).map((item) => <li key={item.id}>{item.title}</li>)}</ul>
                {deviceCases.length > 5 && <p className="muted">{t("And " + (deviceCases.length - 5) + " more.", "আরও " + (deviceCases.length - 5) + "টি।")}</p>}
                <button type="button" className="btn" disabled={syncing} onClick={importDeviceCases}>{syncing ? t("Importing…", "স্থানান্তর হচ্ছে…") : t("Import my device cases", "আমার অভিযোগ স্থানান্তর করুন")}</button>
              </section>
            )}
            {!accountReady && user && <p className="muted">{t("Loading your private cases…", "আপনার ব্যক্তিগত অভিযোগ লোড হচ্ছে…")}</p>}
            {cases.map((c) => (
              <article key={c.id} className="card list">
                <div className="row"><b>{c.title}</b><span className={"tag" + (c.status === 3 ? " ok" : c.status === 2 ? " warn" : "")}>{say(statuses[c.status])}</span></div>
                <span className="muted">{say(issues[c.issue].title)}{c.reference && " · " + c.reference}{c.followUp && " · " + t("follow up ", "খোঁজ ") + c.followUp}</span>
                <div className="bar"><i style={{ width: (c.status + 1) * 25 + "%" }} /></div>
                <div className="pair">
                  <select className="chip" aria-label={t("Status", "অবস্থা")} value={c.status} onChange={(e) => updateCase(cases.map((x) => (x.id === c.id ? { ...x, status: Number(e.target.value) } : x)))}>
                    {statuses.map((s, i) => <option key={s[0]} value={i}>{say(s)}</option>)}
                  </select>
                  <button type="button" className="chip" onClick={() => (confirm === c.id ? deleteCase(c.id) : setConfirm(c.id))}>
                    {confirm === c.id ? t("Tap again to delete", "মুছতে আবার চাপুন") : t("Delete", "মুছুন")}
                  </button>
                </div>
              </article>
            ))}
            {!cases.length && <p className="card">{t("No cases yet.", "এখনও কিছু নেই।")}</p>}
            <button type="button" className="btn" onClick={() => go("report")}>{t("Report a problem", "সমস্যা জানান")}</button>
          </>)}
        </main>
      </div>

      <nav aria-label={t("Main", "প্রধান")}>
        <div className="ind" style={{ transform: `translateX(${tabs.findIndex((x) => x.id === tab) * 100}%)` }} />
        {tabs.map(({ id, Icon, label }) => (
          <button type="button" key={id} aria-current={tab === id ? "page" : undefined} onClick={() => go(id)}>
            <Icon aria-hidden="true" />
            <span>{say(label)}</span>
          </button>
        ))}
      </nav>

      <dialog ref={sheet} aria-label={t("Emergency numbers", "জরুরি নম্বর")}>
        <div>
          <h2>{t("Emergency numbers", "জরুরি নম্বর")}</h2>
          <p className="muted">{t("Tap to call, or dial the number.", "চাপ দিয়ে ফোন করুন, বা নম্বরটি ডায়াল করুন।")}</p>
          {helplines.map((h) => phone(h.number, say(h.label)))}
          {district === "Birbhum" && (<>
            <h3>{t("Birbhum police", "বীরভূম পুলিশ")}</h3>
            {phone(controlRoomPhones[0], t("Control room", "কন্ট্রোল রুম"))}
            {birbhumPoliceStations.filter((s) => localStations.includes(s.name)).map((s) => phone(s.phone, t(s.name + " police station", s.aliases + " থানা")))}
          </>)}
          <button type="button" className="btn alt" onClick={() => sheet.current?.close()}>{t("Close", "বন্ধ করুন")}</button>
        </div>
      </dialog>
    </div>
  );
}
