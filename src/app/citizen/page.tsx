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
    <div className="mx-auto max-w-[480px] px-4 pt-4">
      <Link
        href="/citizen/escalate"
        aria-label="Write a public concern and prepare a post to request help from the relevant authorities"
        className="group block rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-emerald-950 via-emerald-800 to-teal-700 px-4 py-4 text-left text-white shadow-lg ring-2 ring-emerald-900/10 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
      >
        <span className="flex items-center gap-3">
          <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-amber-300 text-2xl text-emerald-950">!</span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold">Need help with a public issue?</span>
            <span className="mt-0.5 block text-sm font-semibold text-emerald-50">Write a concern · Tag the right authority · Share on social media</span>
            <span lang="bn" className="mt-1 block text-sm font-semibold text-amber-100">জনসমস্যা জানান · সংশ্লিষ্ট কর্তৃপক্ষকে ট্যাগ করে শেয়ার করুন</span>
          </span>
          <span aria-hidden="true" className="text-2xl font-bold">→</span>
        </span>
      </Link>
    </div>
    <CitizenApp user={user} advocateVerified={profile?.status === "VERIFIED"} />
  </>;
}
