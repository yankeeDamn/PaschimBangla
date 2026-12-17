import { z } from "zod";
import { requireApi } from "@/lib/access";
import { endpoint, json, readBody } from "@/lib/http";
import { checkout, ownedPurchase, reconcile } from "@/lib/billing";
export function POST(req: Request) {
  return endpoint(async () =>
    json(await checkout((await requireApi("CUSTOMER")).id, await readBody(req))),
  );
}
export function PATCH(req: Request) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER"),
      { id } = z.strictObject({ id: z.uuid() }).parse(await readBody(req));
    await ownedPurchase(user.id, id);
    await reconcile(id);
    return json({ state: (await ownedPurchase(user.id, id)).state });
  });
}
