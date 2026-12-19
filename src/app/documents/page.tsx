import Link from "next/link";
import { currentUser } from "@/lib/access";
import { myTrackers } from "@/lib/directory";

export const metadata = { title: "Digital Document Centre" };

export default async function Documents() {
  const user = await currentUser();
  const items = user?.role === "CUSTOMER" ? await myTrackers(user.id) : [];
  return (
    <main className="help-page form-stack bt-workspace-page">
      <Link href={user?.role === "SUPER_ADMIN" ? "/admin" : user ? "/dashboard" : "/"}>BanglaTrack</Link>
      <h1>Digital Document Centre · <span lang="bn">নাগরিক নথি পরিষেবা</span></h1>
      <p>Prepare documents in English, Bengali or both. These are self-help drafts, not legal advice or official filings. Enter your own Bengali text; automatic translation is not provided.</p>
      <section aria-label="Document services" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,240px),1fr))",gap:16}}>
        <article className="office-card form-stack">
          <h2>Free RTI application</h2>
          <p lang="bn">তথ্যের অধিকার আবেদন</p>
          <p>No account required. Preview and print or save as PDF for free.</p>
          <Link className="btn primary" href="/drafts">Prepare free RTI</Link>
        </article>
        <article className="office-card form-stack">
          <h2>RTI / police escalation pack</h2>
          <p lang="bn">আবেদন ও অভিযোগের খসড়া</p>
          <p>Free editable preview and PDF printing. Optional ₹99 sandbox purchase saves a copy in your account. No live payment.</p>
          <a className="btn" href="#my-documents">Choose a tracker</a>
        </article>
        <article className="office-card form-stack">
          <h2>Private legal notice review</h2>
          <p lang="bn">ব্যক্তিগত আইনি নোটিশ পর্যালোচনা</p>
          <p>Share a draft privately with an eligible advocate you already know. No public lawyer booking.</p>
          <Link className="btn" href="/notices">Open private review</Link>
        </article>
      </section>
      <section id="my-documents" className="form-stack">
        <h2>My documents and trackers</h2>
        {user?.role === "CUSTOMER" ? <>
          <Link className="btn" href="/purchases">Purchase history and saved documents</Link>
          <Link href="/dashboard">Create or manage a tracker</Link>
          {!items.length && <p>No trackers yet. Create one to prepare a linked RTI or escalation draft.</p>}
          {items.map(item => <article key={item.id} className="office-card">
            <h3>{item.title}</h3>
            <Link href={"/drafts/tracker/" + item.id}>Prepare RTI / escalation draft</Link>
          </article>)}
        </> : user ? <p>Citizen document purchases require a citizen account.</p> : <><p>Sign in to access your private trackers and saved documents.</p><Link className="btn primary" href="/login">Sign in</Link><Link href="/register">Create account</Link></>}
      </section>
    </main>
  );
}
