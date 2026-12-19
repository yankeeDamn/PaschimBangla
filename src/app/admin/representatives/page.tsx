import Link from "next/link";
import { revalidatePath } from "next/cache";
import { and, eq, desc } from "drizzle-orm";
import Papa from "papaparse";
import { db } from "@/db";
import { representatives as r, platformAudit as audit } from "@/db/schema";
import { requirePage } from "@/lib/access";
import { representativeInput, batchInput, roles, isOfficialSource } from "@/lib/representative-input";
import { coverage, verifiedOnAfter } from "@/lib/representative-coverage";
import { indiaToday } from "@/lib/model";
import { civicLocalities, localityPath } from "@/data/birbhum-deep-localities";
async function save(form:FormData){
 "use server";
 const user=await requirePage("SUPER_ADMIN");
 const parsed=representativeInput.parse(Object.fromEntries(["localityId","role","seat","name","contact","source","checked","sourceTitle","sourceDated","stalenessNote","mappingNote"].map(k=>[k,form.get(k)??undefined])));
 // An edit never overwrites the import batch label; any edit returns the record to draft and clears its verification date.
 const {importBatch,...input}=parsed;
 const id=Number(form.get("id")||0), revision=Number(form.get("revision")||0);
 await db().transaction(async tx=>{
 const rows=id?await tx.update(r).set({...input,status:"DRAFT",verifiedOn:null,revision:revision+1}).where(and(eq(r.id,id),eq(r.revision,revision))).returning():await tx.insert(r).values({...input,importBatch}).returning();
 if(!rows.length)throw new Error("Record changed; reload.");
 await tx.insert(audit).values({actor:user.id,subject:String(rows[0].id),event:id?"REP_EDIT":"REP_ADD"});
 });
 revalidatePath("/admin/representatives");revalidatePath("/dashboard");
}
async function importRows(form:FormData){
 "use server";
 const user=await requirePage("SUPER_ADMIN");
 const raw=String(form.get("batch")||"");if(raw.length>150000)throw new Error("Import too large");
 let parsed:unknown;
 if(form.get("format")==="CSV"){const result=Papa.parse(raw,{header:true,skipEmptyLines:"greedy"});if(result.errors.length)throw new Error("Invalid CSV");parsed=result.data;}else parsed=JSON.parse(raw);
 const rows=batchInput.parse(parsed);
 await db().transaction(async tx=>{const inserted=await tx.insert(r).values(rows).returning({id:r.id});await tx.insert(audit).values(inserted.map(x=>({actor:user.id,subject:String(x.id),event:"REP_IMPORT"})));});
 revalidatePath("/admin/representatives");
}
async function transition(form:FormData){
 "use server";
 const user=await requirePage("SUPER_ADMIN");
 const id=Number(form.get("id")),revision=Number(form.get("revision")),next=String(form.get("next"));
 if(!["VERIFIED","PUBLISHED","DRAFT"].includes(next)||form.get("confirm")!=="on")throw new Error("Confirmation required");
 await db().transaction(async tx=>{
 const [old]=await tx.select().from(r).where(and(eq(r.id,id),eq(r.revision,revision)));
 if(!old||!(next==="DRAFT"||(next==="VERIFIED"&&old.status==="DRAFT")||(next==="PUBLISHED"&&old.status==="VERIFIED")))throw new Error("Invalid transition");
 // Records imported with a staleness or mapping caveat need an explicit statement that the caveat was resolved.
 if(next!=="DRAFT"&&!isOfficialSource(old.source))throw new Error("Official evidence source required");
 if(next==="VERIFIED"&&(old.stalenessNote||old.mappingNote)&&form.get("resolved")!=="on")throw new Error("Resolve the staleness and mapping notes first");
 const changed=await tx.update(r).set({status:next,verifiedOn:verifiedOnAfter(next as "DRAFT"|"VERIFIED"|"PUBLISHED",old.verifiedOn,indiaToday()),revision:revision+1}).where(and(eq(r.id,id),eq(r.revision,revision))).returning();
 if(!changed.length)throw new Error("Record changed");
 await tx.insert(audit).values({actor:user.id,subject:String(id),event:"REP_"+next});
 });
 revalidatePath("/admin/representatives");revalidatePath("/dashboard");
}
function Fields({row}:{row?:typeof r.$inferSelect}){return <>
 <label>Locality<select name="localityId" defaultValue={row?.localityId} required>{civicLocalities.map(l=><option key={l.id} value={l.id}>{localityPath(l).map(p=>p.name).join(" / ")} (ID {l.id})</option>)}</select></label>
 <label>Role<select name="role" defaultValue={row?.role}>{roles.map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Seat / jurisdiction identifier<input name="seat" defaultValue={row?.seat} required maxLength={160}/></label>
 <label>Officeholder<input name="name" defaultValue={row?.name} required maxLength={160}/></label>
 <label>Official contact only<input name="contact" defaultValue={row?.contact} maxLength={200}/></label>
 <label>Official evidence URL<input name="source" type="url" defaultValue={row?.source} required/></label>
 <label>Evidence checked date<input name="checked" type="date" defaultValue={row?.checked} required/></label>
 <label>Source page title<input name="sourceTitle" defaultValue={row?.sourceTitle} maxLength={200}/></label>
 <label>Date shown on the source page (blank if none)<input name="sourceDated" defaultValue={row?.sourceDated} maxLength={60}/></label>
 <label>Staleness note<textarea name="stalenessNote" defaultValue={row?.stalenessNote} maxLength={500} rows={2}/></label>
 <label>Jurisdiction mapping note<textarea name="mappingNote" defaultValue={row?.mappingNote} maxLength={500} rows={2}/></label></>}
export default async function Page({searchParams}:{searchParams:Promise<{q?:string;status?:string;role?:string}>}){
 await requirePage("SUPER_ADMIN");const {q="",status="",role=""}=await searchParams;
 const rows=await db().select().from(r).orderBy(desc(r.id));
 const report=coverage(rows.map(x=>({localityId:x.localityId,role:x.role,status:x.status as "DRAFT"|"VERIFIED"|"PUBLISHED"})));
 const visible=rows.filter(x=>{const l=civicLocalities.find(l=>l.id===x.localityId);const path=l?localityPath(l).map(p=>p.name).join(" / "):"";return (!status||x.status===status)&&(!role||x.role===role)&&[x.name,x.role,x.seat,x.status,path,String(x.localityId)].some(s=>s.toLowerCase().includes(q.trim().toLowerCase()));});
 return <main className="help-page form-stack"><Link href="/admin">Control centre</Link><h1>Representative Management · প্রতিনিধি পরিচালনা</h1><p>Birbhum and Rampurhat. Imported records are drafts: verify the exact jurisdiction, the officeholder and the official source manually. Edits return records to draft. No PIN-based electoral inference; no constituency or police boundary is inferred.</p><p>{rows.length} records · {rows.filter(x=>x.status==="PUBLISHED").length} published</p>
 <section className="office-card form-stack" aria-label="Rampurhat coverage report"><h2>Rampurhat coverage report</h2><p>{report.summary.expected} expected records: {report.summary.PUBLISHED} published · {report.summary.VERIFIED} verified · {report.summary.DRAFT} draft · {report.summary.MISSING} missing</p>
 <table><thead><tr><th>Area</th><th>Expected</th><th>Published</th><th>Verified</th><th>Draft</th><th>Missing</th></tr></thead><tbody>{report.groups.map(g=><tr key={g.group}><td>{g.group}</td><td>{g.expected}</td><td>{g.PUBLISHED}</td><td>{g.VERIFIED}</td><td>{g.DRAFT}</td><td>{g.MISSING}</td></tr>)}</tbody></table>
 <p>Use the official <a href="https://birbhum.gov.in/whos-who/" rel="noreferrer">district directory</a>, <a href="https://birbhumdprdo.in/reportps" rel="noreferrer">panchayat register</a> and <a href="https://birbhumpolice.wb.gov.in/" rel="noreferrer">police directory</a> to investigate gaps. Confirm current postings and jurisdiction before verification.</p><details><summary>Missing records ({report.missing.length})</summary><ul>{report.missing.map(m=>{const l=civicLocalities.find(x=>x.id===m.localityId);return <li key={m.localityId+m.role}>{m.role} · {l?localityPath(l).map(p=>p.name).join(" / "):m.localityId} (ID {m.localityId})</li>})}</ul></details></section>
 <details className="office-card"><summary>Add representative</summary><form action={save} className="form-stack"><Fields/><button className="btn primary">Save draft</button></form></details>
 <details className="office-card"><summary>Bulk import (maximum 100, all-or-nothing)</summary><form action={importRows} className="form-stack"><select name="format"><option>JSON</option><option>CSV</option></select><p>Fields: localityId, role, seat, name, contact, source, checked. Use locality IDs shown in Add representative. Duplicate seats reject the batch.</p><textarea name="batch" required maxLength={150000} rows={8}/><button className="btn">Import drafts</button></form></details>
 <form className="office-card form-stack"><label>Search name, locality, seat or ID<input name="q" defaultValue={q}/></label><label>Status<select name="status" defaultValue={status}><option value="">All statuses</option>{["DRAFT","VERIFIED","PUBLISHED"].map(s=><option key={s}>{s}</option>)}</select></label><label>Role<select name="role" defaultValue={role}><option value="">All roles</option>{roles.map(s=><option key={s}>{s}</option>)}</select></label><button className="btn">Search</button><Link href="/admin/representatives">Clear filters</Link><p>{visible.length} matching records</p></form>
 {visible.map(row=><article key={row.id} className="office-card form-stack"><h3>{row.name} · {row.role}</h3><p>{row.seat} · {row.status} · Locality {row.localityId}</p><a href={row.source} rel="noreferrer">{row.sourceTitle||"Evidence"} · checked {row.checked}</a>{row.sourceDated&&<p>Source page date: {row.sourceDated}</p>}{row.verifiedOn&&<p>Verified on {row.verifiedOn}</p>}{row.importBatch&&<p><small>Import batch {row.importBatch}</small></p>}{row.stalenessNote&&<p role="note"><strong>Staleness:</strong> {row.stalenessNote}</p>}{row.mappingNote&&<p role="note"><strong>Mapping:</strong> {row.mappingNote}</p>}<details><summary>Edit (returns to draft)</summary><form action={save} className="form-stack"><input type="hidden" name="id" value={row.id}/><input type="hidden" name="revision" value={row.revision}/><Fields row={row}/><button className="btn">Save draft</button></form></details><form action={transition} className="form-stack"><input type="hidden" name="id" value={row.id}/><input type="hidden" name="revision" value={row.revision}/><label><input type="checkbox" name="confirm" required/>I confirm the source, officeholder and exact locality mapping for this action.</label>{row.status==="DRAFT"&&(row.stalenessNote||row.mappingNote)&&<label><input type="checkbox" name="resolved"/>I have resolved the staleness and mapping notes (edit the record to record what I confirmed).</label>}<button className="btn" name="next" value={row.status==="DRAFT"?"VERIFIED":row.status==="VERIFIED"?"PUBLISHED":"DRAFT"}>{row.status==="DRAFT"?"Verify":row.status==="VERIFIED"?"Publish":"Unpublish"}</button></form></article>)}</main>
}
