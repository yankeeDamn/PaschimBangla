import { SandboxCheckout } from "@/components/sandbox-checkout";
import { redirect } from "next/navigation";
import { currentUser, homeFor } from "@/lib/access";
import { ownLawyer } from "@/lib/lawyer-service";
import { LegalWorkspace } from "@/components/legal-navigation";
import { LawyerDashboard } from "@/components/lawyer-dashboard";
import { BilingualText, LanguageToggle } from "@/components/language-preference";
import { isCashfreeSandboxConfigured } from "@/lib/chamber-pilot";
import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, FileCheck2, LockKeyhole, WalletCards } from "lucide-react";

export const metadata = { title: "Advocate dashboard" };

const destinations = [
  { href: "/chamber", title: "Private Chamber", description: "Clients, cases, hearing diary and daily work.", icon: BriefcaseBusiness, action: "Open Chamber Pro" },
  { href: "/notices", title: "Private notice review", description: "Review notices and drafts shared privately with your account.", icon: FileCheck2, action: "Open notice reviews" },
  { href: "/purchases", title: "Subscription history", description: "View existing purchases and sandbox payment history.", icon: WalletCards, action: "View history" },
];

export default async function Dashboard() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/lawyers/dashboard");
  if (user.role !== "CUSTOMER") redirect(homeFor(user.role));
  const profile = await ownLawyer(user.id);
  if (profile?.status !== "VERIFIED") redirect("/lawyers/register");
  const paymentsReady = isCashfreeSandboxConfigured();

  return (
    <LegalWorkspace user={user} title={profile.fullName}>
      <div className="form-stack" style={{ gap: 22 }}>
        <div style={{ display: "flex", justifyContent: "flex-end" }}><LanguageToggle /></div>
        <section aria-labelledby="advocate-welcome" style={{ borderRadius: 18, padding: "clamp(20px, 4vw, 34px)", color: "#f7fbf8", background: "linear-gradient(125deg,#123d31 0%,#1c5b49 62%,#28745d 100%)", display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 18, alignItems: "center" }}>
          <div className="form-stack" style={{ gap: 10 }}>
            <span style={{ color: "#c7e5d8", fontSize: 11, fontWeight: 800, letterSpacing: ".14em", textTransform: "uppercase" }}><BilingualText en="Verified advocate workspace" bn="যাচাইকৃত আইনজীবী কর্মক্ষেত্র" /></span>
            <h2 id="advocate-welcome" style={{ fontSize: "clamp(25px,4vw,38px)", lineHeight: 1.1, letterSpacing: "-.04em" }}><BilingualText en="Your practice, in one place." bn="আপনার পেশাগত কাজ, এক জায়গায়।" /></h2>
            <p style={{ maxWidth: 620, color: "#e0eee7", lineHeight: 1.65 }}><BilingualText en="A private workspace for chamber operations, document review and account management." bn="চেম্বার পরিচালনা, নথি পর্যালোচনা এবং অ্যাকাউন্ট ব্যবস্থাপনার ব্যক্তিগত কর্মক্ষেত্র।" /></p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginTop: 5 }}>
              <Link className="btn" href="/chamber" style={{ background: "#fff", color: "#123d31", borderColor: "#fff" }}><BilingualText en="Open private chamber" bn="ব্যক্তিগত চেম্বার খুলুন" /> <ArrowUpRight size={15}/></Link>
              <Link className="btn" href="/notices" style={{ background: "transparent", color: "#fff", borderColor: "#8eb9a5" }}><BilingualText en="Review private notices" bn="ব্যক্তিগত নোটিশ পর্যালোচনা" /></Link>
            </div>
          </div>
          <div aria-label="Account verification status" style={{ border: "1px solid #83b59d", background: "#ffffff12", borderRadius: 14, padding: "13px 16px", minWidth: 132, textAlign: "center" }}>
            <span style={{ display: "block", fontSize: 10, letterSpacing: ".12em", color: "#c7e5d8", textTransform: "uppercase" }}><BilingualText en="Account" bn="অ্যাকাউন্ট" /></span>
            <strong style={{ display: "block", fontSize: 17, marginTop: 5 }}><BilingualText en="Verified" bn="যাচাইকৃত" /></strong>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, color: "#d9f0e4", marginTop: 5 }}><LockKeyhole size={12}/> <BilingualText en="Private access" bn="ব্যক্তিগত প্রবেশাধিকার" /></span>
          </div>
        </section>

        <section aria-label="Advocate workspace modules" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: 13 }}>
          {destinations.map(({ href, title, description, icon: Icon, action }) => (
            <article key={href} className="office-card form-stack" style={{ padding: 19, borderRadius: 13, gap: 11, minWidth: 0 }}>
              <span style={{ width: 38, height: 38, display: "grid", placeItems: "center", borderRadius: 10, background: "#e6efe8", color: "#194e3f" }}><Icon size={19}/></span>
              <h3 style={{ fontSize: 17 }}>{title === "Private Chamber" ? <BilingualText en={title} bn="ব্যক্তিগত চেম্বার" /> : title === "Private notice review" ? <BilingualText en={title} bn="ব্যক্তিগত নোটিশ পর্যালোচনা" /> : <BilingualText en={title} bn="সাবস্ক্রিপশনের ইতিহাস" />}</h3>
              <p style={{ color: "#5c6e63", lineHeight: 1.55, minHeight: 42 }}>{href === "/chamber" ? <BilingualText en={description} bn="মক্কেল, মামলা, শুনানির দিনপঞ্জি এবং দৈনন্দিন কাজ।" /> : href === "/notices" ? <BilingualText en={description} bn="আপনার অ্যাকাউন্টে ব্যক্তিগতভাবে শেয়ার করা নোটিশ ও খসড়া পর্যালোচনা করুন।" /> : <BilingualText en={description} bn="বিদ্যমান ক্রয় এবং স্যান্ডবক্স পেমেন্টের ইতিহাস দেখুন।" />}</p>
              <Link className="text-link" href={href}><BilingualText en={action} bn={href === "/chamber" ? "চেম্বার প্রো খুলুন" : href === "/notices" ? "নোটিশ পর্যালোচনা খুলুন" : "ইতিহাস দেখুন"} /> <ArrowUpRight size={14}/></Link>
            </article>
          ))}
        </section>

        <section className="legal-box form-stack" style={{ borderRadius: 13, padding: 20, gap: 12 }}>
          <div>
            <span className="eyebrow"><BilingualText en="Practice activity" bn="পেশাগত কার্যক্রম" /></span>
            <h2 style={{ fontSize: 21, marginTop: 5 }}><BilingualText en="Availability &amp; existing requests" bn="উপস্থিতি ও আগের অনুরোধ" /></h2>
            <p style={{ color: "#5c6e63", marginTop: 5 }}><BilingualText en="Your availability preference does not publish your profile or enable public discovery or new consultation booking." bn="উপস্থিতির পছন্দ আপনার প্রোফাইল প্রকাশ করে না বা সর্বসাধারণের জন্য আইনজীবী খোঁজা কিংবা নতুন পরামর্শ বুকিং চালু করে না।" /></p>
          </div>
          <LawyerDashboard initialAvailability={profile.isAvailableNow} />
        </section>

        <section className="legal-box form-stack" style={{ borderRadius: 13, padding: 20, gap: 9 }}>
          <div className="row-between" style={{ flexWrap: "wrap" }}>
            <div>
              <span className="eyebrow">Chamber Pro · ₹799/month</span>
              <h2 style={{ fontSize: 21, marginTop: 5 }}><BilingualText en="Subscription access" bn="সাবস্ক্রিপশন প্রবেশাধিকার" /></h2>
            </div>
            <span style={{ borderRadius: 30, padding: "5px 10px", background: paymentsReady ? "#e6efe8" : "#f6eddf", color: paymentsReady ? "#245b40" : "#80501f", fontSize: 11, fontWeight: 750 }}>{paymentsReady ? "Sandbox configured" : "Sandbox pending"}</span>
          </div>
          <p style={{ color: "#5c6e63" }}>{paymentsReady ? "Sandbox checkout is configured; live payments remain disabled." : "Payment integration is pending. Verified pilot access is available only to explicitly allowlisted advocate accounts."}</p>
          <SandboxCheckout product="CHAMBER_PRO" enabled={paymentsReady}/>
        </section>
        <p style={{ color: "#647469", fontSize: 12, textAlign: "center" }}>Private advocate workspace · Citizen services remain separate · Public advocate discovery and new consultation booking are disabled.</p>
      </div>
    </LegalWorkspace>
  );
}
