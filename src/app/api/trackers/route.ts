import { requireApi } from "@/lib/access";
import { myTrackers } from "@/lib/directory";
import { endpoint, json, readBody } from "@/lib/http";
import { saveTracker } from "@/lib/tracker-service";
export function GET() {
  return endpoint(async () => json(await myTrackers((await requireApi("CUSTOMER")).id)));
}
export function POST(req: Request) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json(await saveTracker(user.id, await readBody(req)), 201);
  });
}
