import "@fontsource-variable/anek-bangla/wght.css";
import "@fontsource/hind-siliguri/400.css";
import "@fontsource/hind-siliguri/600.css";
import "./citizen.css";
import { CitizenApp } from "@/components/citizen-app";

export const metadata = {
  title: "Citizen app · নাগরিক অ্যাপ",
  description: "Public services, complaint guides and emergency numbers in Bangla and English.",
};
export default function CitizenPage() {
  return <CitizenApp />;
}
