import { requireApi } from "@/lib/access";
import { endpoint, json, readBody } from "@/lib/http";
import { setAvailability } from "@/lib/lawyer-service";
export function PATCH(req: Request) {
  return endpoint(async () =>
    json(await setAvailability((await requireApi("CUSTOMER")).id, await readBody(req))),
  );
}
