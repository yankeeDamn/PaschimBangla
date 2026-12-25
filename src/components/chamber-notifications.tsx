"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {message,request} from "@/lib/client";
type Notice={id:string;source_type:string;scheduled_for:string;title:string;body:string;status:string};
export function ChamberNotifications({initial}:{initial:Notice[]}){
 const router=useRouter();const [busy,setBusy]=useState(false);const [status,setStatus]=useState("");
 async function update(id:string,next:"READ"|"DISMISSED"){if(busy)return;setBusy(true);setStatus("");try{await request("/api/chamber/notifications","PATCH",{id,status:next});router.refresh();}catch(e){setStatus(message(e));}finally{setBusy(false);}}
 const open=initial.filter(n=>n.status==="OPEN").length;
 return <main className="help-page form-stack bt-workspace-page"><a href="/chamber">← Chamber OS</a><h1>Notifications · অনুস্মারক</h1><p>In-app reminders for open tasks and hearings due today or within the next seven calendar days. Rescheduled or completed items are cancelled on refresh.</p><p>{open} unread reminder(s)</p>{initial.map(n=><article className="office-card" key={n.id}><strong>{n.title}</strong><p>{n.scheduled_for} · {n.source_type}</p><p>{n.body}</p><p>Status: {n.status}</p>{n.status==="OPEN"&&<><button disabled={busy} onClick={()=>update(n.id,"READ")}>Mark as read</button> <button disabled={busy} onClick={()=>update(n.id,"DISMISSED")}>Dismiss</button></>}</article>)}{!initial.length&&<p>No upcoming reminders.</p>}<p role="status">{status}</p></main>;
}