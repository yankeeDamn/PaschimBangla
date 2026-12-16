import Link from "next/link";
import { requirePage } from "@/lib/access";
import { governmentOffices } from "@/data/birbhum-government";
import { birbhumPoliceStations, policeDirectorySource, policeSourceAccessed } from "@/data/birbhum-police";
export default async function SourceReview() {
  await requirePage("SUPER_ADMIN");
  return <main className="help-page form-stack">
    <Link href="/admin">Back to control centre</Link>
    <h1>Source review queue</h1>
    <p>Read-only source snapshots. Confirm current postings before publishing changes. Existing directory editors remain available in the control centre.</p>
    <h2>Government offices</h2>
    {governmentOffices.map(o => <article className="office-card" key={o.id}><h3>{o.role} · {o.area}</h3><p>{o.name || "Officer name requires verification"}</p><p>{o.sourceDate || "Source date not supplied"}</p><a href={o.source}>Review official source</a></article>)}
    <h2>Police station sources</h2>
    <p>Accessed {policeSourceAccessed}. Confirm office contacts and current officers independently.</p>
    {birbhumPoliceStations.map(s => <article className="office-card" key={s.name}><h3>{s.name}</h3><p>{s.phone} · {s.email}</p><a href={policeDirectorySource}>Review official source</a></article>)}
  </main>;
}
