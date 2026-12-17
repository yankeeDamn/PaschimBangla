import { requireApi } from "@/lib/access";
import { directory, myTrackers } from "@/lib/directory";
import { endpoint, json } from "@/lib/http";
import { verifiedLawyers } from "@/lib/lawyer-service";
export const dynamic = "force-dynamic";
export function GET() {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    const [data, trackers, lawyers] = await Promise.all([
      directory(),
      myTrackers(user.id),
      verifiedLawyers(),
    ]);
    return json({ ...data, trackers, lawyers });
  });
}
