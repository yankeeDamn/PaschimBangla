import { requireApi } from "@/lib/access";
import { endpoint, json, readBody } from "@/lib/http";
import { importDirectory, importInput } from "@/lib/imports";
export function POST(req: Request) {
  return endpoint(async () => {
    const actor = await requireApi("SUPER_ADMIN");
    return json(await importDirectory(importInput.parse(await readBody(req, 3 * 1024 * 1024)), actor.id));
  });
}
