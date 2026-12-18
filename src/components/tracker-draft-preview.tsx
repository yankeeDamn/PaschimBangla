"use client";
import { useState } from "react";
import { SandboxCheckout } from "./sandbox-checkout";
import Link from "next/link";
import { rtiDraft, escalationDraft, type DraftInput, type DraftLanguage } from "@/lib/civic-drafts";
const fields: [keyof DraftInput,string][] = [["authority","Receiving authority"],["subject","Subject"],["records","Requested records / facts and reference"],["applicant","Applicant"],["address","Postal address"],["date","Date"]];
export function TrackerDraftPreview({initial,context,trackerId}:{trackerId:string;initial:DraftInput;context:{district:string;reference:string;filed:string}}) {
 const [input,setInput]=useState(initial);
 const [kind,setKind]=useState<"RTI"|"ESCALATION">("RTI");
 const [language,setLanguage]=useState<DraftLanguage>("BILINGUAL");
 const [reviewed,setReviewed]=useState(false);
 const draft=(kind==="RTI"?rtiDraft:escalationDraft)(input,language);
 return <main className="help-page form-stack">
 <div className="form-stack print:hidden">
 <Link href="/dashboard">Back to my trackers</Link><h1>Citizen document centre · নাগরিক আবেদন</h1>
 <p>Free editable preview. An optional ₹99 sandbox pack saves a copy to purchase history. Standard self-help formatting, not legal advice. Verify the recipient, facts, procedure and fees. No automatic translation or submission. Edits are not saved.</p>
 <p>District: {context.district} · Reference: {context.reference} · Filed: {context.filed}</p>
 <button className="btn" onClick={()=>{setInput(v=>({...v,records:[v.records,"District: "+context.district,"Reference: "+context.reference,"Filed: "+context.filed].filter(Boolean).join("\n")}));setReviewed(false)}}>Include tracker reference in draft</button>
 <label>Document<select aria-label="Document" value={kind} onChange={e=>{setKind(e.target.value as typeof kind);setReviewed(false)}}><option value="RTI">RTI application</option><option value="ESCALATION">Police / civic follow-up representation</option></select></label>
 {fields.map(([key,label])=><label key={key}>{label}<textarea maxLength={2000} value={input[key]} onChange={e=>{setInput(v=>({...v,[key]:e.target.value}));setReviewed(false)}}/></label>)}
 <label>Language<select value={language} onChange={e=>{setLanguage(e.target.value as DraftLanguage);setReviewed(false)}}><option value="EN">English</option><option value="BN">বাংলা</option><option value="BILINGUAL">Both</option></select></label>
 <label><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/> I reviewed the facts and recipient. I understand this is a draft, not an official filing.</label>
 <button className="btn primary" disabled={!reviewed} onClick={()=>window.print()}>Print / Save as PDF</button>
 {reviewed && <SandboxCheckout product="DOCUMENT_PACK" document={{trackerId,documentKind:kind,language,draft}}/>}
 </div><article className="office-card" style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{draft}</article>
 </main>;
}
