import { requireApi } from "@/lib/access";
import { endpoint, json, readBody } from "@/lib/http";
import { saveChamber } from "@/lib/chamber";
export function POST(req: Request) {
  return endpoint(async () => {
    const u = await requireApi("CUSTOMER");
    await saveChamber(u.id, await readBody(req));
    return json({ saved: true });
  });
}
