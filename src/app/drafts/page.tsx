"use client";
import { useState } from "react";
import Link from "next/link";
import { rtiDraft, type DraftInput, type DraftLanguage } from "@/lib/civic-drafts";
const fields: [keyof DraftInput,string][] = [["authority","Public authority"],["subject","Subject"],["records","Existing records requested"],["applicant","Applicant name"],["address","Postal address"],["date","Date"]];
export default function Drafts() {
  const [input,setInput] = useState<DraftInput>({authority:"",subject:"",records:"",applicant:"",address:"",date:""});
  const [language,setLanguage] = useState<DraftLanguage>("BILINGUAL");
  return <main className="help-page form-stack">
    <Link href="/documents">Digital Document Centre</Link><h1>Free RTI draft · তথ্যের অধিকার আবেদন</h1>
    <p>Standard self-help template, not legal advice. Check the correct authority, eligibility, fees and procedure before submitting. Your entries remain in this page's memory; nothing is submitted or saved by BanglaTrack. Enter Bengali text yourself for Bengali fields; this tool does not translate your entries.</p>
    <a href="https://rtionline.wb.gov.in/aspx/index.aspx">Official West Bengal RTI portal</a>
    <div className="form-stack print:hidden">{fields.map(([key,label]) => <label key={key}>{label}<textarea maxLength={2000} value={input[key]} onChange={e=>setInput(old=>({...old,[key]:e.target.value}))}/></label>)}
    <label>Language<select value={language} onChange={e=>setLanguage(e.target.value as DraftLanguage)}><option value="EN">English</option><option value="BN">বাংলা</option><option value="BILINGUAL">Both</option></select></label>
    <button className="btn primary" onClick={()=>window.print()}>Print / Save as PDF</button></div>
    <article className="office-card" style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{rtiDraft(input,language)}</article>
  </main>;
}
