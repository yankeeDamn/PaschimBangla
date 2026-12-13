import { Workspace } from "@/components/workspace";
import { requirePage } from "@/lib/access";
import { directory, myTrackers } from "@/lib/directory";
export const metadata = { title: "District atlas" };
export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ district?: string }>;
}) {
  const user = await requirePage("CUSTOMER");
  const [data, items, params] = await Promise.all([directory(), myTrackers(user.id), searchParams]);
  return <Workspace user={user} data={data} initialItems={items} initialSlug={params.district} />;
}
