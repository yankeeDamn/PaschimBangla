"use client";
import { useMemo,useState } from "react";
import { districtSeed } from "@/data/districts";
import { buildGrievanceDrafts,platformShareUrl,type GrievanceChannel } from "@/lib/grievance-draft";
import { message,request } from "@/lib/client";

// Curated X handles only where an official government source or official profile identifies the account.
const officialHandleSuggestions=[
 {handle:"@WBPolice",name:"West Bengal Police",category:"Police & public safety",platform:"X",profile:"https://x.com/WBPolice",source:"https://wbpolice.gov.in/",sourceLabel:"West Bengal Police website"},
 {handle:"@pwdwb_gov",name:"West Bengal Public Works Department",category:"Roads & public works",platform:"X",profile:"https://x.com/pwdwb_gov",source:"https://pwd.wb.gov.in/services/resources/Orders/550-PW_638451577482490353.pdf",sourceLabel:"Department order naming its official X handle"},
];
const categories=["Roads & public works","Water supply & sanitation","Electricity","Health services","Education","Police & public safety","Land & records","Municipality / Panchayat","Welfare schemes & pensions","Transport","Environment","Other"];
type Saved={reference:string;status:string;notice:string};
const labels:Record<GrievanceChannel,string>={x:"X",facebook:"Facebook",instagram:"Instagram"};
export function GrievanceComposer(){
 const [language,setLanguage]=useState<"en"|"bn">("en"),[category,setCategory]=useState(categories[0]),[district,setDistrict]=useState("Birbhum"),[locality,setLocality]=useState(""),[details,setDetails]=useState(""),[name,setName]=useState(""),[contact,setContact]=useState(""),[officialHandles,setOfficialHandles]=useState(""),[channels,setChannels]=useState<GrievanceChannel[]>(["x","facebook","instagram"]),[confirmAccuracy,setConfirmAccuracy]=useState(false),[confirmPrivacy,setConfirmPrivacy]=useState(false),[saved,setSaved]=useState<Saved|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const drafts=useMemo(()=>buildGrievanceDrafts({category,district,locality,details,officialHandles,language}),[category,district,locality,details,officialHandles,language]);
 const t=(en:string,bn:string)=>language==="bn"?bn:en;
 function toggle(c:GrievanceChannel){setChannels(old=>old.includes(c)?old.filter(x=>x!==c):[...old,c]);}
 async function share(c:GrievanceChannel){
  const text=drafts[c];
  if(c==="instagram"){
   try{if(navigator.share) await navigator.share({text});else{await navigator.clipboard.writeText(text);window.open("https://www.instagram.com/","_blank","noopener,noreferrer");}}
   catch(e){if(e instanceof Error&&e.name!=="AbortError")setError("Sharing unavailable. Copy the draft and paste it into Instagram.");}
   return;
  }
  const url=platformShareUrl(c,text);if(url)window.open(url,"_blank","noopener,noreferrer");
 }
 async function save(e:React.FormEvent){
  e.preventDefault();setError("");setSaved(null);setBusy(true);
  try{const result=await request<Saved>("/api/citizen/grievances","POST",{category,district,locality,details,name,contact,officialHandles,language,channels,drafts,confirmAccuracy,confirmPrivacy});setSaved(result);}
  catch(e){setError(message(e));}finally{setBusy(false);}
 }
 return <form className="list" onSubmit={save}>
  <div className="pair"><button type="button" className={language==="en"?"btn":"btn alt"} onClick={()=>setLanguage("en")}>English</button><button type="button" className={language==="bn"?"btn":"btn alt"} onClick={()=>setLanguage("bn")}>বাংলা</button></div>
  <label className="field">{t("Concern category","সমস্যার ধরন")}<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
  <label className="field">{t("District","জেলা")}<select value={district} onChange={e=>setDistrict(e.target.value)}>{districtSeed.map(d=><option key={d.name} value={d.name}>{d.name}</option>)}</select></label>
  <label className="field">{t("Locality / block / ward","এলাকা / ব্লক / ওয়ার্ড")}<input value={locality} onChange={e=>setLocality(e.target.value)} maxLength={180} placeholder="e.g. Rampurhat, Ward 8"/></label>
  <label className="field">{t("Describe the concern (avoid private or sensitive personal details)","সমস্যাটি লিখুন (ব্যক্তিগত বা সংবেদনশীল তথ্য দেবেন না)")}<textarea required minLength={20} maxLength={5000} rows={6} value={details} onChange={e=>setDetails(e.target.value)} placeholder={t("What happened, where, since when, and what action is requested?","কী হয়েছে, কোথায়, কবে থেকে এবং কী পদক্ষেপ চান?")}/></label>
  <div className="list"><label className="field">{t("Government/public official handles (optional; verify before tagging)","সরকারি আধিকারিকের হ্যান্ডেল (ঐচ্ছিক; ট্যাগের আগে যাচাই করুন)")}<input value={officialHandles} onChange={e=>setOfficialHandles(e.target.value)} maxLength={500} placeholder="@verifiedHandle, @department"/></label><p className="muted">{t("Suggested accounts are limited to handles published by the department or identified on its official profile. Check the profile again before posting; this directory cannot guarantee that an account is currently monitored.","প্রস্তাবিত অ্যাকাউন্টগুলি দপ্তরের প্রকাশিত বা অফিসিয়াল প্রোফাইলে চিহ্নিত হ্যান্ডেলের মধ্যে সীমিত। পোস্টের আগে আবার প্রোফাইল যাচাই করুন; এই ডিরেক্টরি অ্যাকাউন্টটি বর্তমানে সক্রিয়ভাবে পর্যবেক্ষণ করা হচ্ছে কি না নিশ্চিত করে না।")}</p><div className="list"><b>{t("Suggested official X handles for this concern","এই সমস্যার জন্য প্রস্তাবিত অফিসিয়াল X হ্যান্ডেল")}</b>{officialHandleSuggestions.filter(item=>item.category===category).map(item=><article className="office-card" key={item.handle}><b>{item.name}</b><p><a href={item.profile} target="_blank" rel="noreferrer">{item.handle} ↗</a> · {item.platform}</p><p className="muted">{t("Source: ","সূত্র: ")}<a href={item.source} target="_blank" rel="noreferrer">{item.sourceLabel}</a></p><button className="btn alt" type="button" onClick={()=>setOfficialHandles(old=>old.split(/[ ,]+/).filter(Boolean).includes(item.handle)?old:([old.trim(),item.handle].filter(Boolean).join(", ").slice(0,500)))}>{t("Add handle to draft","খসড়ায় হ্যান্ডেল যোগ করুন")} +</button></article>)}{!officialHandleSuggestions.some(item=>item.category===category)&&<p className="muted">{t("No social handle is listed for this category yet. Use the official office directory to identify the responsible authority; we will not guess an account.","এই বিভাগের জন্য এখনও কোনো সোশ্যাল হ্যান্ডেল তালিকাভুক্ত নেই। সংশ্লিষ্ট দপ্তর খুঁজতে অফিসিয়াল ডিরেক্টরি ব্যবহার করুন; আমরা অনুমান করে অ্যাকাউন্ট যোগ করি না।")}</p>}</div><a className="btn alt" href="/services#ps-directory-title">{t("Find government office and contact details","সরকারি দপ্তর ও যোগাযোগের তথ্য খুঁজুন")} →</a></div>
  <details className="card"><summary>{t("Optional private contact details","ঐচ্ছিক ব্যক্তিগত যোগাযোগের তথ্য")}</summary><p className="muted">These details are stored with the draft and are not included in social posts.</p><label className="field">{t("Your name","আপনার নাম")}<input value={name} onChange={e=>setName(e.target.value)} maxLength={100}/></label><label className="field">{t("Phone or email","ফোন বা ইমেল")}<input value={contact} onChange={e=>setContact(e.target.value)} maxLength={80}/></label></details>
  <section className="card list"><b>{t("Choose where you plan to share","কোথায় শেয়ার করবেন")}</b>{(["x","facebook","instagram"] as const).map(c=><label key={c} className="step"><input type="checkbox" checked={channels.includes(c)} onChange={()=>toggle(c)}/>{labels[c]}</label>)}<p className="muted">Drafts open the platforms' share flows. Instagram may require copy/paste. Direct API publishing is not enabled until platform apps, permissions and account tokens are configured.</p></section>
  <section className="card list"><b>{t("Preview your posts","পোস্টের খসড়া দেখুন")}</b>{(["x","facebook","instagram"] as const).filter(c=>channels.includes(c)).map(c=><label className="field" key={c}>{labels[c]}<textarea rows={5} readOnly value={drafts[c]}/><button className="btn alt" type="button" onClick={()=>share(c)}>{t("Open share flow","শেয়ার করার পদ্ধতি খুলুন")} · {labels[c]}</button></label>)}</section>
  <label className="step"><input type="checkbox" checked={confirmAccuracy} onChange={e=>setConfirmAccuracy(e.target.checked)} required/><span>{t("I confirm this account is based on my genuine experience and I have checked the facts.","আমি নিশ্চিত করছি যে অভিযোগটি আমার প্রকৃত অভিজ্ঞতার ভিত্তিতে এবং তথ্য যাচাই করেছি।")}</span></label>
  <label className="step"><input type="checkbox" checked={confirmPrivacy} onChange={e=>setConfirmPrivacy(e.target.checked)} required/><span>{t("I have removed private information about other people and understand public posts can be widely shared.","আমি অন্যের ব্যক্তিগত তথ্য সরিয়েছি এবং বুঝি প্রকাশ্য পোস্ট ব্যাপকভাবে ছড়াতে পারে।")}</span></label>
  {error&&<p className="card" role="alert">{error}</p>}{saved&&<section className="card list" role="status"><b>Draft saved · খসড়া সংরক্ষিত</b><strong>{saved.reference}</strong><p>{saved.notice}</p></section>}
  <button className="btn" type="submit" disabled={busy||details.trim().length<20||!confirmAccuracy||!confirmPrivacy}>{busy?t("Saving…","সংরক্ষণ হচ্ছে…"):t("Save grievance draft","খসড়া সংরক্ষণ করুন")}</button>
 </form>;
}
