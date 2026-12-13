import { requireApi } from "@/lib/access";
import { directory, myTrackers } from "@/lib/directory";
import { endpoint, json } from "@/lib/http";
export const dynamic = "force-dynamic";
export function GET() {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    const [data, trackers] = await Promise.all([directory(), myTrackers(user.id)]);
    return json({ ...data, trackers });
  });
}
