import Link from "next/link";
import { revalidatePath } from "next/cache";
import { and, eq, desc } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { localityJurisdictions as j, platformAudit as audit } from "@/db/schema";
import { requirePage } from "@/lib/access";
import { jurisdictionInput, jurisdictionKinds } from "@/lib/jurisdiction-mapping";
import { civicLocalities, localityPath } from "@/data/birbhum-deep-localities";
import { indiaToday } from "@/lib/model";

async function importDrafts(form: FormData) {
 "use server";
 const user = await requirePage("SUPER_ADMIN");
 const raw = String(form.get("batch") || "");
 if (raw.length > 150000) throw new Error("Import too large");
 const rows = z.array(jurisdictionInput).min(1).max(100).parse(JSON.parse(raw));
 await db().transaction(async tx => {
  const inserted = await tx.insert(j).values(rows).returning({id:j.id});
  await tx.insert(audit).values(inserted.map(r=>({actor:user.id,subject:String(r.id),event:"JURISDICTION_IMPORT"})));
 });
 revalidatePath("/admin/jurisdictions");
}
async function changeStatus(form: FormData) {
 "use server";
 const user = await requirePage("SUPER_ADMIN");
 const id = Number(form.get("id")), revision = Number(form.get("revision"));
 const next = z.enum(["DRAFT","VERIFIED","PUBLISHED"]).parse(form.get("next"));
 if(form.get("confirm") !== "on") throw new Error("Evidence confirmation required");
 await db().transaction(async tx => {
  const [old] = await tx.select().from(j).where(and(eq(j.id,id),eq(j.revision,revision)));
  if(!old || !(next==="DRAFT" || (next==="VERIFIED" && old.status==="DRAFT") || (next==="PUBLISHED" && old.status==="VERIFIED"))) throw new Error("Invalid transition");
  if(next!=="DRAFT") jurisdictionInput.parse({localityId:old.localityId,kind:old.kind,authorityId:old.authorityId,authorityName:old.authorityName,source:old.source,checked:old.checked,evidence:old.evidence});
  const changed = await tx.update(j).set({status:next,verifiedOn:next==="DRAFT"?null:next==="VERIFIED"?indiaToday():old.verifiedOn,revision:revision+1}).where(and(eq(j.id,id),eq(j.revision,revision))).returning();
  if(!changed.length) throw new Error("Record changed; reload");
  await tx.insert(audit).values({actor:user.id,subject:String(id),event:"JURISDICTION_"+next});
 });
 revalidatePath("/admin/jurisdictions"); revalidatePath("/dashboard");
}
export default async function Page(){
 await requirePage("SUPER_ADMIN");
 const rows = await db().select().from(j).orderBy(desc(j.id));
 return <main className="help-page form-stack"><Link href="/admin">Control centre</Link><h1>Jurisdiction Management · অধিক্ষেত্র পরিচালনা</h1>
 <p>Exact locality evidence only. Never infer electoral or police boundaries from PIN codes or parent localities. Split or disputed boundaries must remain drafts.</p>
 <p>{rows.length} mappings · {rows.filter(r=>r.status==="DRAFT").length} drafts · {rows.filter(r=>r.status==="VERIFIED").length} verified · {rows.filter(r=>r.status==="PUBLISHED").length} published</p>
 <section className="office-card form-stack"><h2>Official source collection</h2><a href="https://ceowestbengal.nic.in/">Electoral directory</a><a href="https://lgdirectory.gov.in/">Local government directory</a><a href="https://birbhumpolice.wb.gov.in/">Police directory</a><p>These links are research starting points, not proof of any particular mapping.</p></section>
 <details className="office-card"><summary>Import JSON drafts (maximum 100)</summary><form action={importDrafts} className="form-stack"><p>Fields: localityId (number), kind ({jurisdictionKinds.join(", ")}), authorityId, authorityName, source, checked (YYYY-MM-DD), evidence. Duplicate identities reject the entire batch.</p><textarea name="batch" required maxLength={150000} rows={8}/><button className="btn">Import drafts</button></form><details><summary>Locality IDs</summary><ul>{civicLocalities.map(l=><li key={l.id}>{l.id}: {localityPath(l).map(p=>p.name).join(" / ")}</li>)}</ul></details></details>
 {rows.map(r=><article className="office-card form-stack" key={r.id}><h2>{r.authorityName} · {r.kind}</h2><p>Locality {r.localityId} · {r.authorityId} · {r.status}</p><a href={r.source} rel="noreferrer">Official evidence · {r.checked}</a><p>{r.evidence}</p><form action={changeStatus} className="form-stack"><input type="hidden" name="id" value={r.id}/><input type="hidden" name="revision" value={r.revision}/><label><input type="checkbox" name="confirm" required/>I confirm exact jurisdiction and current official evidence for this action.</label>{r.status!=="PUBLISHED"&&<button className="btn" name="next" value={r.status==="DRAFT"?"VERIFIED":"PUBLISHED"}>{r.status==="DRAFT"?"Verify":"Publish"}</button>}{r.status!=="DRAFT"&&<button className="btn" name="next" value="DRAFT">Return to draft</button>}</form></article>)}
 </main>
}
