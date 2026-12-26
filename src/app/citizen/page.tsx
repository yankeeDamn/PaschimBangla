import "@fontsource-variable/anek-bangla/wght.css";
import "@fontsource/hind-siliguri/400.css";
import "@fontsource/hind-siliguri/600.css";
import "./citizen.css";
import Link from "next/link";
import { CitizenApp } from "@/components/citizen-app";
import { currentUser } from "@/lib/access";
import { ownLawyer } from "@/lib/lawyer-service";

export const metadata = {
  title: "Citizen app · নাগরিক অ্যাপ",
  description: "Public services, complaint guides and emergency numbers in Bangla and English.",
};
export default async function CitizenPage() {
  const user = await currentUser();
  const profile = user?.role === "CUSTOMER" ? await ownLawyer(user.id) : null;
  return <>
    <div className="mx-auto max-w-[480px] px-4 pt-3">
      <Link href="/citizen/escalate" className="block rounded-2xl bg-emerald-800 px-4 py-3 text-center font-semibold text-white shadow-sm">
        Public grievance & government escalation · জনস্বার্থে অভিযোগ জানান
      </Link>
    </div>
    <CitizenApp user={user} advocateVerified={profile?.status === "VERIFIED"} />
  </>;
}
