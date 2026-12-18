import Link from "next/link";
import { revalidatePath } from "next/cache";
import { desc, inArray } from "drizzle-orm";
import { requirePage } from "@/lib/access";
import { db } from "@/db";
import { platformAudit } from "@/db/schema";
import { records, events, reasons, reviewState, verified, revision } from "@/lib/source-register";
import { recordDecision } from "@/lib/source-decisions";

async function review(form: FormData) {
  "use server";
  const user = await requirePage("SUPER_ADMIN");
  await recordDecision(user.id,String(form.get("key")),String(form.get("decision")),Number(form.get("previous")));
  revalidatePath("/admin/source-review");
}
export default async function SourceReview({ searchParams }: {searchParams: Promise<{q?:string; status?:string; page?:string}>}) {
  await requirePage("SUPER_ADMIN");
  const {q="", status="", page="1"} = await searchParams;
  const decisions = await db().selectDistinctOn([platformAudit.subject]).from(platformAudit)
    .where(inArray(platformAudit.event, events)).orderBy(platformAudit.subject,desc(platformAudit.id));
  const latest = new Map(decisions.map(row=>[row.subject,row]));
  const entries = records.map(row => {
    const decision=latest.get(row.key);
    return {row,decision,state:reviewState(decision?.event,decision?.created)};
  });
  const states=["Correction requested","Review due","Needs revision","Awaiting review","Verified"];
  const found=entries.filter(({row,state})=>(!status||state===status)&&(row.title+" "+row.detail).toLowerCase().includes(q.trim().toLowerCase()));
  const number=Math.min(Math.max(1,parseInt(page)||1),Math.max(1,Math.ceil(found.length/40)));
  const href=(p:number)=>"?"+new URLSearchParams({q,status,page:String(p)});
  return <main className="help-page form-stack"><Link href="/admin">Control centre</Link><h1>Directory source review</h1>
    <p>Verification expires after 30 days. Compare each entry with its official source. Flag an incorrect entry for a directory edit before confirming the revised version.</p>
    <nav>{states.map(s=><p key={s}><Link href={"?status="+encodeURIComponent(s)}>{s} ({entries.filter(e=>e.state===s).length})</Link></p>)}</nav>
    <form><label>Search entries<input name="q" defaultValue={q}/></label><label>Review status<select name="status" defaultValue={status}><option value="">All</option>{states.map(s=><option key={s}>{s}</option>)}</select></label><button>Filter</button></form>
    <p>{found.length} matching entries · Page {number}</p>
    {found.slice((number-1)*40,number*40).map(({row,decision,state})=><article key={row.key} className="office-card"><h2>{row.title}</h2><p>{row.detail}</p><a href={row.source} target="_blank" rel="noreferrer">Official source ↗</a>
      <p>{state} {decision && " · "+decision.created.toISOString().slice(0,10)} {decision && reasons[decision.event as keyof typeof reasons]}</p>
      <form action={review}><input type="hidden" name="key" value={row.key}/><input type="hidden" name="previous" value={decision?.id??0}/><button name="decision" value={verified}>Confirm official source</button> <button name="decision" value={revision}>Flag for revision</button></form></article>)}
    {number>1&&<Link href={href(number-1)}>Previous</Link>}{number*40<found.length&&<Link href={href(number+1)}>Next</Link>}</main>;
}
