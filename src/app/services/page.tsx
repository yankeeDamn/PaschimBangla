import Link from "next/link";
import { StatewideDirectory } from "@/components/statewide-directory";
import { GovernmentDirectory } from "@/components/government-directory";
import { parseLocalityId } from "@/data/birbhum-government";
import "./services.css";

export const metadata = {
  title: "Citizen public services | BanglaTrack",
  description: "Find West Bengal public-service portals, plain-language civic guidance, emergency help and government office directories in one place.",
};

const essentials = [
  { title: "Emergency response", bn: "জরুরি পরিষেবা", detail: "Police, fire and ambulance assistance.", action: "Call 112", href: "tel:112", tone: "urgent" },
  { title: "Report online financial fraud", bn: "অনলাইন আর্থিক প্রতারণা", detail: "Call the national cyber-fraud helpline immediately and contact your bank.", action: "Call 1930", href: "tel:1930", tone: "urgent" },
  { title: "Free legal aid", bn: "বিনামূল্যে আইনি সহায়তা", detail: "Ask about eligibility and the nearest Legal Services Authority.", action: "Call 15100", href: "tel:15100", tone: "support" },
];

const portals = [
  { title: "e-District certificates", bn: "ই-ডিস্ট্রিক্ট সার্টিফিকেট", detail: "Caste, income, residence and other listed certificates.", href: "https://edistrict.wb.gov.in/", label: "Open West Bengal e-District" },
  { title: "Land records", bn: "জমির রেকর্ড", detail: "Use Banglarbhumi for land-record services.", href: "https://banglarbhumi.gov.in/", label: "Open Banglarbhumi" },
  { title: "RTI online", bn: "অনলাইন তথ্যের অধিকার", detail: "Submit an information request to the appropriate public authority.", href: "https://rtionline.wb.gov.in/aspx/index.aspx", label: "Open RTI portal" },
  { title: "Cyber crime reporting", bn: "সাইবার অপরাধের অভিযোগ", detail: "Report cybercrime through the official national portal.", href: "https://cybercrime.gov.in/", label: "Open cybercrime portal" },
  { title: "Lost or stolen phone", bn: "হারানো বা চুরি হওয়া ফোন", detail: "Find the official CEIR service for blocking a handset.", href: "https://www.ceir.gov.in/", label: "Open CEIR" },
  { title: "Free legal aid application", bn: "আইনি সহায়তার আবেদন", detail: "Check the official legal-services application channel.", href: "https://scourtapp.nic.in/lsams/nologin/applicationFiling.action?requestLocale=en", label: "Open legal-aid portal" },
];

export default async function Services({ searchParams }: { searchParams: Promise<{ locality?: string | string[] }> }) {
  const params = await searchParams;
  return (
    <main className="public-services">
      <header className="ps-header">
        <Link className="ps-brand" href="/">BanglaTrack<span> নাগরিক সহায়তা</span></Link>
        <nav aria-label="Public services navigation">
          <Link href="/citizen">Citizen app</Link>
          <Link href="/help">Emergency &amp; legal help</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </header>

      <section className="ps-hero">
        <p className="ps-eyebrow">WEST BENGAL · CITIZEN PUBLIC SERVICES</p>
        <h1>Public services, made easier to find.</h1>
        <p lang="bn" className="ps-bengali">নাগরিক পরিষেবা ও সরকারি দপ্তরের তথ্য—এক জায়গায়।</p>
        <p className="ps-intro">Find official portals, understand the next steps and locate government offices. Choose the relevant service below; applications are completed with the responsible authority.</p>
        <div className="ps-actions">
          <Link className="ps-button ps-button-light" href="/citizen">Open Citizen App <span lang="bn">নাগরিক অ্যাপ</span></Link>
          <Link className="ps-button ps-button-outline" href="/help">Get urgent help</Link>
        </div>
        <p className="ps-disclaimer">BanglaTrack is an independent information and follow-up service, not a government department or an application-submission authority.</p>
      </section>

      <section className="ps-section" aria-labelledby="ps-essential">
        <div className="ps-section-heading"><div><p className="ps-eyebrow">START HERE</p><h2 id="ps-essential">Urgent and essential help</h2></div><Link href="/help">All help resources →</Link></div>
        <div className="ps-essential-grid">
          {essentials.map((item) => <article className={`ps-essential ${item.tone}`} key={item.title}>
            <p className="ps-bn">{item.bn}</p><h3>{item.title}</h3><p>{item.detail}</p>
            <a href={item.href}>{item.action} ↗</a>
          </article>)}
        </div>
      </section>

      <section className="ps-section" aria-labelledby="ps-portals">
        <div className="ps-section-heading"><div><p className="ps-eyebrow">OFFICIAL ONLINE CHANNELS</p><h2 id="ps-portals">Find a government service</h2><p>These links lead to external official portals. Check current eligibility, fees, required documents and submission instructions on the destination website.</p></div></div>
        <div className="ps-portal-grid">
          {portals.map((item, index) => <article className="ps-portal" key={item.title}>
            <span className="ps-index">{String(index + 1).padStart(2, "0")}</span>
            <p className="ps-bn">{item.bn}</p><h3>{item.title}</h3><p>{item.detail}</p>
            <a href={item.href} target="_blank" rel="noopener noreferrer">{item.label} ↗</a>
          </article>)}
        </div>
      </section>

      <section className="ps-section ps-guides" aria-labelledby="ps-guides">
        <div><p className="ps-eyebrow">CITIZEN WORKSPACE</p><h2 id="ps-guides">Prepare, record and follow up</h2><p>Use the private citizen workspace to prepare a complaint draft and keep your own reference numbers and follow-up notes. Saving a record here does not submit it to a government office.</p></div>
        <div className="ps-guide-links">
          <Link href="/citizen"><strong>Citizen app</strong><span>Complaint guides, draft preparation and private follow-up records →</span></Link>
          <Link href="/documents"><strong>Document centre</strong><span>Explore available self-help document tools and private notice review →</span></Link>
          <Link href="/drafts"><strong>RTI draft assistant</strong><span>Prepare a draft for your own review before filing with the authority →</span></Link>
        </div>
      </section>

      <section className="ps-section ps-directory" aria-labelledby="ps-directory-title">
        <div className="ps-section-heading"><div><p className="ps-eyebrow">OFFICE FINDER</p><h2 id="ps-directory-title">Find the right office</h2><p>Explore statewide district and police directories, then use the Birbhum locality pilot to narrow down documented administrative contacts.</p></div></div>
        <StatewideDirectory />
        <GovernmentDirectory initialLocality={parseLocalityId(params.locality)} />
      </section>

      <section className="ps-safety">
        <h2>Protect your personal information</h2>
        <ul>
          <li>Use the official portal or an authorised service centre for applications.</li>
          <li>Never share an OTP, password, UPI PIN or banking credentials with anyone claiming to help.</li>
          <li>Check the web address before entering identity or payment details.</li>
          <li>Confirm office jurisdiction and contact details before travelling.</li>
        </ul>
        <p>BanglaTrack does not collect government application documents through this directory, issue certificates, guarantee outcomes or provide emergency dispatch.</p>
      </section>

      <footer className="ps-footer"><Link href="/">BanglaTrack</Link><span>Independent civic information · <Link href="/privacy">Privacy &amp; data protection</Link></span><Link href="/help">Help and support</Link></footer>
    </main>
  );
}
