import Link from "next/link";
import { revalidatePath } from "next/cache";
import { and, eq, desc } from "drizzle-orm";
import Papa from "papaparse";
import { db } from "@/db";
import { representatives as r, platformAudit as audit } from "@/db/schema";
import { requirePage } from "@/lib/access";
import { representativeInput, batchInput, roles } from "@/lib/representative-input";
import { civicLocalities, localityPath } from "@/data/birbhum-deep-localities";
async function save(form:FormData){
 "use server";
 const user=await requirePage("SUPER_ADMIN");
 const input=representativeInput.parse(Object.fromEntries(["localityId","role","seat","name","contact","source","checked"].map(k=>[k,form.get(k)])));
 const id=Number(form.get("id")||0), revision=Number(form.get("revision")||0);
 await db().transaction(async tx=>{
 const rows=id?await tx.update(r).set({...input,status:"DRAFT",revision:revision+1}).where(and(eq(r.id,id),eq(r.revision,revision))).returning():await tx.insert(r).values(input).returning();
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
 const changed=await tx.update(r).set({status:next,revision:revision+1}).where(and(eq(r.id,id),eq(r.revision,revision))).returning();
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
 <label>Evidence checked date<input name="checked" type="date" defaultValue={row?.checked} required/></label></>}
export default async function Page({searchParams}:{searchParams:Promise<{q?:string}>}){
 await requirePage("SUPER_ADMIN");const {q=""}=await searchParams;
 const rows=await db().select().from(r).orderBy(desc(r.id));
 const visible=rows.filter(x=>[x.name,x.role,x.seat,x.status].some(s=>s.toLowerCase().includes(q.toLowerCase())));
 return <main className="help-page form-stack"><Link href="/admin">Control centre</Link><h1>Representative Management · প্রতিনিধি পরিচালনা</h1><p>Birbhum pilot. Verify exact jurisdiction and official source manually. Edits return records to draft. No PIN-based electoral inference.</p><p>{rows.length} records · {rows.filter(x=>x.status==="PUBLISHED").length} published</p>
 <details className="office-card"><summary>Add representative</summary><form action={save} className="form-stack"><Fields/><button className="btn primary">Save draft</button></form></details>
 <details className="office-card"><summary>Bulk import (maximum 100, all-or-nothing)</summary><form action={importRows} className="form-stack"><select name="format"><option>JSON</option><option>CSV</option></select><p>Fields: localityId, role, seat, name, contact, source, checked. Use locality IDs shown in Add representative. Duplicate seats reject the batch.</p><textarea name="batch" required maxLength={150000} rows={8}/><button className="btn">Import drafts</button></form></details>
 <form><label>Search name, role, seat or status<input name="q" defaultValue={q}/></label><button className="btn">Search</button></form>
 {visible.map(row=><article key={row.id} className="office-card form-stack"><h3>{row.name} · {row.role}</h3><p>{row.seat} · {row.status} · Locality {row.localityId}</p><a href={row.source} rel="noreferrer">Evidence · {row.checked}</a><details><summary>Edit (returns to draft)</summary><form action={save} className="form-stack"><input type="hidden" name="id" value={row.id}/><input type="hidden" name="revision" value={row.revision}/><Fields row={row}/><button className="btn">Save draft</button></form></details><form action={transition} className="form-stack"><input type="hidden" name="id" value={row.id}/><input type="hidden" name="revision" value={row.revision}/><label><input type="checkbox" name="confirm" required/>I confirm the source, officeholder and exact locality mapping for this action.</label><button className="btn" name="next" value={row.status==="DRAFT"?"VERIFIED":row.status==="VERIFIED"?"PUBLISHED":"DRAFT"}>{row.status==="DRAFT"?"Verify":row.status==="VERIFIED"?"Publish":"Unpublish"}</button></form></article>)}</main>
}
