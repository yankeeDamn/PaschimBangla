import { requireApi } from "@/lib/access";
import { directory } from "@/lib/directory";
import { endpoint, json } from "@/lib/http";
export function GET() {
  return endpoint(async () => {
    await requireApi("SUPER_ADMIN");
    return json(await directory());
  });
}
