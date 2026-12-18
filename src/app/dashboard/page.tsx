import Link from "next/link";
import { Workspace } from "@/components/workspace";
import { requirePage } from "@/lib/access";
import { directory, myTrackers } from "@/lib/directory";
import { ownLawyer, verifiedLawyers } from "@/lib/lawyer-service";
export const metadata = { title: "District atlas" };
export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ district?: string; view?: string }>;
}) {
  const user = await requirePage("CUSTOMER");
  const [data, items, lawyers, profile, params] = await Promise.all([
    directory(),
    myTrackers(user.id),
    verifiedLawyers(),
    ownLawyer(user.id),
    searchParams,
  ]);
  return (
    <>
    <nav aria-label="Citizen document services" className="help-link"><Link href="/documents">Digital Document Centre · নাগরিক নথি পরিষেবা</Link></nav>
    <Workspace
      user={user}
      data={data}
      initialItems={items}
      initialLawyers={lawyers}
      openLawyers={params.view === "lawyers"}
      verified={profile?.status === "VERIFIED"}
      initialSlug={params.district}
    />
    </>
  );
}
