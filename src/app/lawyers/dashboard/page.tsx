import { SandboxCheckout } from "@/components/sandbox-checkout";
import { redirect } from "next/navigation";
import { currentUser, homeFor } from "@/lib/access";
import { ownLawyer } from "@/lib/lawyer-service";
import { LegalWorkspace } from "@/components/legal-navigation";
import { LawyerDashboard } from "@/components/lawyer-dashboard";
export const metadata = { title: "Advocate dashboard" };
export default async function Dashboard() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/lawyers/dashboard");
  if (user.role !== "CUSTOMER") redirect(homeFor(user.role));
  const profile = await ownLawyer(user.id);
  if (profile?.status !== "VERIFIED") redirect("/lawyers/register");
  return (
    <LegalWorkspace user={user} title={profile.fullName}>
      <a className="btn" href="/chamber">Open private chamber</a>
      <a href="/notices">Review private legal notice drafts</a>
      <LawyerDashboard initialAvailability={profile.isAvailableNow} />
    <SandboxCheckout product="CHAMBER_PRO"/>
    </LegalWorkspace>
  );
}
