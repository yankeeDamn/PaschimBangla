"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ChamberData } from "@/lib/chamber";
import { indiaToday } from "@/lib/model";
import { request, message } from "@/lib/client";
export function ChamberDesk({ data }: { data: ChamberData }) {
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
      <a href="/lawyers/dashboard">Advocate dashboard</a>
      <h1>Private chamber</h1><div className="bt-workspace-shortcuts"><a href="#chamber-hearings">Hearing diary</a><a href="#chamber-clients">Client intake</a><a href="#chamber-cases">Cases</a></div>
      <nav>
        <a href="/api/chamber/logs">Download case log (CSV)</a> ·{" "}
        <a href="/purchases">Subscription history</a>
      </nav>
      <section id="chamber-hearings" className="office-card form-stack">
        <h2>Hearing diary · শুনানির দিনপঞ্জি</h2>
        <p>{hearings.filter(m => m.hearing === today).length} today · {hearings.filter(m => (m.hearing ?? "") < today).length} past hearing dates to review</p>
        <label>Hearing period<select value={diaryFilter} onChange={e=>setDiaryFilter(e.target.value)}><option value="upcoming">Upcoming (including today)</option><option value="past">Past dates to review</option><option value="all">All open cases</option></select></label>
        <label>Specific date<input type="date" value={diaryDate} onChange={e=>{setDiaryDate(e.target.value);setDiaryFilter("all");}} /></label>
        <button type="button" onClick={()=>setDiaryDate("")}>Clear date filter</button>
        {!visibleHearings.length && <p>No hearings match this selection.</p>}
        {visibleHearings.map(m=><p key={m.id}><time>{m.hearing}</time> · <button type="button" onClick={()=>{setMatter(m.id);document.getElementById("chamber-cases")?.scrollIntoView({block:"start"});}}>{m.title}</button></p>)}
      </section>
      <details className="office-card">
        <summary>Customize client intake</summary>
        <form className="form-stack" onSubmit={(e) => submit(e, "form")}>
          <label>
            Questions, one per line
            <textarea name="fields" defaultValue={data.fields.join("\n")} />
          </label>
          <button disabled={busy}>Save form</button>
        </form>
      </details>
      <section id="chamber-clients" className="office-card form-stack">
        <h2>Client intake · মক্কেলের তথ্য</h2>
        <p>Collect only necessary information. Explain the purpose to the client before recording personal data. <a href="/privacy">Privacy notice</a></p>
        <label>
          Client record
          <select value={client} onChange={(e) => setClient(e.target.value)}>
            <option value="">New client</option>
            {data.people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <form key={client} className="form-stack" onSubmit={(e) => submit(e, "client")}>
          <label>
            Client name
            <input name="name" required maxLength={100} defaultValue={person?.name} />
          </label>
          <label>
            Indian mobile (optional)
            <input type="tel" name="phone" pattern="[0-9]{10}" defaultValue={person?.phone ?? ""} />
          </label>
          {data.fields.map((k, i) => (
            <label key={k}>
              {k}
              <input name={"field" + i} maxLength={500} defaultValue={person?.intake[k] ?? ""} />
            </label>
          ))}
          <button disabled={busy}>Save client</button>
        </form>
        {person?.phone && (
          <a
            href={
              "https://wa.me/91" +
              person.phone +
              "?text=" +
              encodeURIComponent("Please contact the chamber about your appointment.")
            }
            target="_blank"
            rel="noreferrer"
          >
            Open WhatsApp reminder
          </a>
        )}
      </section>
      <section id="chamber-cases" className="office-card form-stack">
        <h2>Cases</h2>
        <label>
          Case record
          <select value={matter} onChange={(e) => setMatter(e.target.value)}>
            <option value="">New case</option>
            {data.matters.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </label>
        <form key={matter} className="form-stack" onSubmit={(e) => submit(e, "case")}>
          <label>
            Client
            <select name="client" required defaultValue={current?.client ?? ""}>
              <option value="">Select client</option>
              {data.people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Case title
            <input name="title" required maxLength={100} defaultValue={current?.title} />
          </label>
          <label>
            Status
            <select name="status" defaultValue={current?.status}>
              <option>OPEN</option>
              <option>CLOSED</option>
            </select>
          </label>
          <label>
            Next hearing
            <input type="date" name="hearing" defaultValue={current?.hearing ?? ""} />
          </label>
          <label>
            Case notes
            <textarea name="notes" maxLength={5000} defaultValue={current?.notes} />
          </label>
          <button disabled={busy}>Save case</button>
        </form>
      </section>
      <p role="status">{status}</p>
    </main>
  );
}
