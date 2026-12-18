import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePage } from "@/lib/access";
import { records, reasons } from "@/lib/source-register";
import { recordDecision } from "@/lib/source-decisions";
async function report(form: FormData) {
  "use server";
  const user = await requirePage("CUSTOMER");
  await recordDecision(user.id,String(form.get("key")),String(form.get("reason")));
  redirect("/services/corrections?sent=1");
}
export default async function Corrections({searchParams}:{searchParams:Promise<{q?:string;sent?:string}>}) {
  await requirePage("CUSTOMER");
  const {q="", sent}=await searchParams;
  const matches=q.trim().length>=2?records.filter(r=>(r.title+" "+r.detail).toLowerCase().includes(q.trim().toLowerCase())):[];
  return <main className="help-page form-stack"><Link href="/services">Citizen services</Link><h1>Report a directory correction</h1>
    {sent==="1"&&<p role="status">Your report is in the verification queue.</p>}
    <form><label>Office, station, place or PIN<input name="q" minLength={2} required defaultValue={q}/></label><button>Find entry</button></form>
    {q&&<p>{matches.length} matches. Showing up to 30. Narrow your search to find a specific entry.</p>}
    {matches.slice(0,30).map(r=><article key={r.key} className="office-card"><h2>{r.title}</h2><p>{r.detail}</p><a href={r.source} rel="noreferrer" target="_blank">Official source ↗</a>
    <form action={report}><input type="hidden" name="key" value={r.key}/><label>What needs checking?<select name="reason">{Object.entries(reasons).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><button>Request verification</button></form></article>)}</main>;
}
