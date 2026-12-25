"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { message, request } from "@/lib/client";
import type { ChamberDocument } from "@/lib/chamber-documents";

const types = ["GENERAL","LEGAL_NOTICE","RTI","APPLICATION","AFFIDAVIT","REPLY","OTHER"];
const statusLabel: Record<string,string> = {
  DRAFT:"Draft", IN_REVIEW:"In review", APPROVED:"Approved", RETURNED:"Returned", ARCHIVED:"Archived",
};

export function ChamberDocumentStudio({ initialDocuments }: { initialDocuments: ChamberDocument[] }) {
  const router = useRouter();
  const [selected,setSelected] = useState("");
  const current = initialDocuments.find(d => d.id === selected);
  const [title,setTitle] = useState("");
  const [documentType,setDocumentType] = useState("GENERAL");
  const [caseId,setCaseId] = useState("");
  const [content,setContent] = useState("");
  const [note,setNote] = useState("");
  const [viewVersion,setViewVersion] = useState("");
  const [busy,setBusy] = useState(false);
  const [status,setStatus] = useState("");
  function load(id: string) {
    const doc = initialDocuments.find(d => d.id === id);
    setSelected(id); setTitle(doc?.title ?? ""); setDocumentType(doc?.document_type ?? "GENERAL");
    setCaseId(doc?.case_id ?? ""); setContent(doc?.content ?? "");
    setViewVersion(doc ? String(doc.current_version) : "");
  }
  async function act(payload: Record<string,unknown>) {
    if (busy) return;
    setBusy(true); setStatus("");
    try { await request("/api/chamber/documents","POST",payload); setStatus("Saved."); router.refresh(); }
    catch (error) { setStatus(message(error)); }
    finally { setBusy(false); }
  }
  return <main className="help-page form-stack bt-workspace-page">
    <a href="/chamber">← Chamber OS</a>
    <h1>Document Studio · নথি প্রস্তুতি</h1>
    <p>Private chamber drafts with version history and advocate-controlled review. Approval is an internal workflow only; it does not file, send or certify a document.</p>
    <div className="office-card form-stack">
      <label>Existing document
        <select value={selected} onChange={e=>load(e.target.value)}>
          <option value="">Create a new draft</option>
          {initialDocuments.map(d=><option key={d.id} value={d.id}>{d.title} · {statusLabel[d.status] ?? d.status} · v{d.current_version}</option>)}
        </select>
      </label>
      {current && <p>Status: <strong>{statusLabel[current.status] ?? current.status}</strong> · Version {current.current_version}</p>}
      <label>Document title<input value={title} onChange={e=>setTitle(e.target.value)} maxLength={180} required /></label>
      <label>Document type<select value={documentType} onChange={e=>setDocumentType(e.target.value)}>{types.map(t=><option key={t} value={t}>{t.replaceAll("_"," ")}</option>)}</select></label>
      <label>Linked chamber case ID (optional)<input value={caseId} onChange={e=>setCaseId(e.target.value)} placeholder="Case UUID" /></label>
      {current && <label>Version history<select value={viewVersion} onChange={e=>{const version=e.target.value;setViewVersion(version);const item=current.versions?.find(v=>String(v.version)===version);if(item)setContent(item.content);}}>{(current.versions ?? []).map(v=><option key={v.version} value={String(v.version)}>Version {v.version} · {new Date(v.created_at).toLocaleString("en-IN")}</option>)}</select></label>}
      <label>Document text<textarea value={content} onChange={e=>setContent(e.target.value)} rows={14} maxLength={100000} /></label>
      <button disabled={busy || !title.trim()} onClick={()=>act({action:"save",id:selected || undefined,title,documentType,caseId:caseId || null,content})}>Save draft / new version</button>
      {selected && current?.status !== "APPROVED" && current?.status !== "ARCHIVED" && <button disabled={busy} onClick={()=>act({action:"submit",id:selected})}>Submit for advocate review</button>}
      {selected && current?.status === "IN_REVIEW" && <>
        <button disabled={busy} onClick={()=>act({action:"approve",id:selected})}>Approve document</button>
        <label>Return note (kept private)<input value={note} onChange={e=>setNote(e.target.value)} maxLength={1000}/></label>
        <button disabled={busy} onClick={()=>act({action:"return",id:selected,note})}>Return for changes</button>
      </>}
      {selected && current?.status !== "ARCHIVED" && current?.status !== "IN_REVIEW" && <button disabled={busy} onClick={()=>act({action:"archive",id:selected})}>Archive</button>}
      <p role="status">{status}</p>
    </div>
    <section className="form-stack"><h2>Version history</h2>
      {initialDocuments.map(d=><article className="office-card" key={d.id}><strong>{d.title}</strong><p>{statusLabel[d.status] ?? d.status} · Current version {d.current_version} · {d.versions?.length ?? 1} recent version(s) retained here · Updated {new Date(d.updated_at).toLocaleString("en-IN")}</p><button type="button" onClick={()=>load(d.id)}>Open current version</button></article>)}
      {!initialDocuments.length && <p>No chamber documents yet.</p>}
    </section>
  </main>;
}