import { Landing } from "@/components/landing";
import { currentUser, homeFor } from "@/lib/access";
import { redirect } from "next/navigation";
export default async function Home() {
  const user = await currentUser();
  if (user) redirect(homeFor(user.role));
  return <Landing />;
}
