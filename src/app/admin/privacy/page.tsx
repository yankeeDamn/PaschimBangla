import Link from "next/link";
import { desc, inArray } from "drizzle-orm";
import { db } from "@/db";
import { platformAudit as a } from "@/db/schema";
import { requirePage } from "@/lib/access";
const kinds = ["PRIVACY_ACCESS_REQUEST","PRIVACY_CORRECTION_REQUEST","PRIVACY_ERASURE_REQUEST","PRIVACY_WITHDRAWAL_REQUEST"];
export default async function PrivacyAdmin() {
  await requirePage("SUPER_ADMIN");
  const rows = await db().select({id:a.id,actor:a.actor,event:a.event,created:a.created}).from(a).where(inArray(a.event,kinds)).orderBy(desc(a.id)).limit(200);
  return <main className="help-page form-stack">
    <Link href="/admin">Control centre</Link>
    <h1>Privacy administration · গোপনীয়তা ব্যবস্থাপনা</h1>
    <p>Latest 200 submitted requests. This queue contains account identifiers and request metadata only, not confidential case content.</p>
    <section className="office-card"><h2>Review procedure</h2><ol><li>Verify the requester and scope.</li><li>Identify applicable retention duties and legal holds.</li><li>Arrange a secure response and record the outcome through an approved procedure.</li></ol><p>Deletion, consent withdrawal and resolution recording are not automated in this pilot. Do not treat this queue as evidence that requests have been fulfilled.</p></section>
    {!rows.length && <p>No requests recorded.</p>}
    {rows.map(r=><article className="office-card" key={r.id}><h3>Request #{r.id}</h3><p>{r.event} · {r.created.toISOString()}</p><p>Account: {r.actor ?? "Unavailable"}</p></article>)}
  </main>;
}
