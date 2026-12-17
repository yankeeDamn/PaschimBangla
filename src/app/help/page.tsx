import Link from "next/link";
import { PublicSafety } from "@/components/public-safety";
export const metadata = { title: "Emergency and legal help | BanglaTrack" };
export default function Help() {
  return (
    <main className="help-page form-stack">
      <Link href="/">← BanglaTrack</Link>
      <h1>Emergency &amp; legal help</h1>
      <p lang="bn">জরুরি পরিষেবা ও আইনি সহায়তা</p>
      <section className="admin-box form-stack">
        <h2>Immediate danger · জরুরি বিপদ</h2>
        <p>
          For police, fire or a medical emergency, call now and give your
          location.
        </p>
        <p lang="bn">
          পুলিশ, দমকল বা জরুরি চিকিৎসার জন্য ফোন করে নিজের অবস্থান জানান।
        </p>
        <a className="btn primary" href="tel:112">
          Call 112 · ফোন করুন
        </a>
        <a href="https://www.mha.gov.in/emergency-response-support-system-erss">
          Emergency Response Support System
        </a>
      </section>
      <section className="admin-box form-stack">
        <h2>Financial cyber fraud · অনলাইন আর্থিক প্রতারণা</h2>
        <p>
          Call immediately, report the incident online and keep the
          acknowledgement number.
        </p>
        <p lang="bn">
          এখনই ফোন করুন, অনলাইনে অভিযোগ জানান এবং প্রাপ্তিস্বীকার নম্বর রাখুন।
        </p>
        <a className="btn primary" href="tel:1930">
          Call 1930 · ফোন করুন
        </a>
        <a href="https://cybercrime.gov.in/">
          Report online · অনলাইনে অভিযোগ জানান
        </a>
      </section>
      <section className="admin-box form-stack">
        <h2>Legal help · আইনি সহায়তা</h2>
        <Link href="/lawyers/register">Register as Advocate</Link>
        <p>
          Call the legal-aid helpline and describe the issue. Ask about
          eligibility, documents and your nearest legal services office.
        </p>
        <p lang="bn">
          আইনি সহায়তার জন্য ফোন করে সমস্যাটি জানান। যোগ্যতা, প্রয়োজনীয় কাগজপত্র ও
          নিকটবর্তী দপ্তরের ঠিকানা জেনে নিন।
        </p>
        <a className="btn primary" href="tel:15100">
          Call 15100 · ফোন করুন
        </a>
        <p>
          <strong>Birbhum DLSA · বীরভূম জেলা আইনি পরিষেবা কর্তৃপক্ষ</strong>
          <br />
          ADR Centre, District Judge’s Court Compound, Suri, Birbhum 731101.
        </p>
        <a href="https://cdnbbsr.s3waas.gov.in/s3ec05240c945bb72980130446fc2b40fb/uploads/2025/12/2025122423.pdf#page=11">
          Find district legal services · জেলা আইনি পরিষেবা
        </a>
        <a href="https://scourtapp.nic.in/lsams/nologin/applicationFiling.action?requestLocale=en">
          Apply for legal aid · অনলাইন আবেদন ও হেল্পলাইন
        </a>
      </section>
      <section className="admin-box form-stack">
        <PublicSafety />
        <h3>FIR / GD and complaint follow-up · অভিযোগের পরবর্তী পদক্ষেপ</h3>
        <p>Report the incident to police. Keep your GD reference or FIR copy, and contact the station for the assigned investigating officer. For refusal to record information about a cognizable offence, section 173(4) of BNSS provides a written escalation by post to the Superintendent of Police; seek legal aid if needed.</p>
        <p lang="bn">থানায় ঘটনা জানান, জিডি নম্বর বা এফআইআরের কপি রাখুন। তদন্তকারী কর্মকর্তার তথ্য থানায় জেনে নিন। আমলযোগ্য অপরাধের তথ্য নথিভুক্ত করতে অস্বীকার করলে আইনি সহায়তা নিয়ে পুলিশ সুপারের কাছে লিখিতভাবে ডাকযোগে জানান।</p>
        <a href="https://www.indiacode.nic.in/handle/123456789/20099">BNSS · official legislation</a>
        <p>BanglaTrack is not an official complaint filing service; it stores personal follow-up records only.</p>
      </section>
      <p>Official resources checked 14 Dec 2026.</p>
      <Link href="/privacy">Privacy · গোপনীয়তা</Link>
    </main>
  );
}
