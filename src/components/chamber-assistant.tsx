"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {message,request} from "@/lib/client";
type Draft={id:string;title:string;instructions:string;facts:string;source_material:string;draft_text:string;status:string;updated_at:string};
export function ChamberAssistant({initial}:{initial:Draft[]}){
 const router=useRouter();const [selected,setSelected]=useState("");const current=initial.find(d=>d.id===selected);
 const [title,setTitle]=useState("");const [instructions,setInstructions]=useState("");const [facts,setFacts]=useState("");const [sources,setSources]=useState("");const [busy,setBusy]=useState(false);const [status,setStatus]=useState("");
 function load(id:string){const d=initial.find(x=>x.id===id);setSelected(id);setTitle(d?.title??"");setInstructions(d?.instructions??"");setFacts(d?.facts??"");setSources(d?.source_material??"");}
 async function act(payload:Record<string,unknown>){if(busy)return;setBusy(true);setStatus("");try{await request("/api/chamber/assistant","POST",payload);router.refresh();setStatus("Saved.");}catch(e){setStatus(message(e));}finally{setBusy(false);}}
 return <main className="help-page form-stack bt-workspace-page"><a href="/chamber">← Chamber OS</a><h1>AI Legal Assistant · নিরাপদ খসড়া সহায়ক</h1>
 <section className="office-card form-stack"><strong>AI model: not connected</strong><p>This release does not send private information to an AI provider. It creates a structured working brief from your own text only. No legal research, statutes or case citations are generated. External AI integration requires separate approval and a privacy review.</p></section>
 <section className="office-card form-stack"><label>Saved working draft<select value={selected} onChange={e=>load(e.target.value)}><option value="">New draft</option>{initial.map(d=><option key={d.id} value={d.id}>{d.title} · {d.status}</option>)}</select></label>
 <label>Draft title<input value={title} onChange={e=>setTitle(e.target.value)} maxLength={180}/></label>
 <label>Advocate instructions / intended outcome<textarea rows={3} value={instructions} onChange={e=>setInstructions(e.target.value)} maxLength={5000}/></label>
 <label>Material facts supplied by the advocate<textarea rows={6} value={facts} onChange={e=>setFacts(e.target.value)} maxLength={30000}/></label>
 <label>Source material / excerpts (user-provided only)<textarea rows={6} value={sources} onChange={e=>setSources(e.target.value)} maxLength={50000}/></label>
 <button disabled={busy||!title.trim()} onClick={()=>act({action:"save",id:selected||undefined,title,instructions,facts,sourceMaterial:sources,caseId:null})}>Save private brief</button>
 {selected&&<button disabled={busy} onClick={()=>act({action:"build",id:selected})}>Build structured working draft</button>}
 {current?.draft_text&&<article className="office-card form-stack"><h2>Working draft · {current.status}</h2><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{current.draft_text}</pre>{current.status==="READY_FOR_ADVOCATE_REVIEW"&&<button disabled={busy} onClick={()=>act({action:"approve",id:selected})}>Advocate approves this draft</button>}</article>}
 {selected&&<button disabled={busy} onClick={()=>act({action:"delete",id:selected})}>Delete private draft</button>}<p role="status">{status}</p></section>
 <section><h2>Saved drafts</h2>{initial.map(d=><article className="office-card" key={d.id}><strong>{d.title}</strong><p>{d.status} · Updated {new Date(d.updated_at).toLocaleString("en-IN")}</p><button onClick={()=>load(d.id)}>Open</button></article>)}{!initial.length&&<p>No saved briefs yet.</p>}</section>
 </main>;
}