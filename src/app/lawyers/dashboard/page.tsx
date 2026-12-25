import { SandboxCheckout } from "@/components/sandbox-checkout";
import { redirect } from "next/navigation";
import { currentUser, homeFor } from "@/lib/access";
import { ownLawyer } from "@/lib/lawyer-service";
import { LegalWorkspace } from "@/components/legal-navigation";
import { LawyerDashboard } from "@/components/lawyer-dashboard";
import { isCashfreeSandboxConfigured } from "@/lib/chamber-pilot";
export const metadata = { title: "Advocate dashboard" };
export default async function Dashboard() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/lawyers/dashboard");
  if (user.role !== "CUSTOMER") redirect(homeFor(user.role));
  const profile = await ownLawyer(user.id);
  if (profile?.status !== "VERIFIED") redirect("/lawyers/register");
  const paymentsReady = isCashfreeSandboxConfigured();
  return (
    <LegalWorkspace user={user} title={profile.fullName}>
      <section className="legal-box form-stack">
        <h2>Private practice workspace · <span lang="bn">ব্যক্তিগত চেম্বার</span></h2>
        <p>Verified advocate account. Public discovery and new consultation booking remain disabled.</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,220px),1fr))",gap:12}}>
          <article className="office-card form-stack"><h3>Chamber Pro</h3><p>Clients, cases and hearing records.</p><a className="btn primary" href="/chamber">Open private chamber</a></article>
          <article className="office-card form-stack"><h3>Private notice review</h3><p>Review drafts shared privately with your account.</p><a className="btn" href="/notices">Open reviews</a></article>
          <article className="office-card form-stack"><h3>Subscription history</h3><p>Manage existing sandbox purchases.</p><a className="btn" href="/purchases">Purchase history</a></article>
        </div>
      </section>
      <LawyerDashboard initialAvailability={profile.isAvailableNow} />
      <section className="legal-box form-stack"><h2>Chamber Pro · ₹799/month</h2><p>{paymentsReady ? "Sandbox checkout is configured; no live payment is enabled." : "Payment integration status: sandbox pending. Verified pilot access is available only to explicitly allowlisted advocate accounts."}</p><SandboxCheckout product="CHAMBER_PRO" enabled={paymentsReady}/></section>
    </LegalWorkspace>
  );
}
