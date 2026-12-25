import "@fontsource-variable/anek-bangla/wght.css";
import "@fontsource/hind-siliguri/400.css";
import "@fontsource/hind-siliguri/600.css";
import "./citizen.css";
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
  return <CitizenApp user={user} advocateVerified={profile?.status === "VERIFIED"} />;
}
