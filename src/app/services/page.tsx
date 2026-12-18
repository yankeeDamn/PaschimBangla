import { StatewideDirectory } from "@/components/statewide-directory";
import Link from "next/link";
import { GovernmentDirectory } from "@/components/government-directory";
import { parseLocalityId } from "@/data/birbhum-government";
export const metadata = { title: "Government offices and public services | BanglaTrack" };
export default async function Services({ searchParams }: { searchParams: Promise<{ locality?: string | string[] }> }) {
  const params = await searchParams;
  return (
    <main className="help-page form-stack">
      <Link href="/">← BanglaTrack</Link>
      <h1>Government offices &amp; public services</h1>
      <p lang="bn">সরকারি দপ্তর ও নাগরিক পরিষেবা</p>
      <p>Independent civic directory. Select a district for its administration desk and published police directories.</p>
      <nav aria-label="Related services"><Link href="/dashboard">Citizen workspace</Link> · <Link href="/help">Emergency and legal help</Link></nav>
      <Link href="/services/corrections">Report a directory correction · তথ্য সংশোধন</Link>
      <StatewideDirectory />
      <GovernmentDirectory initialLocality={parseLocalityId(params.locality)} />
    </main>
  );
}
