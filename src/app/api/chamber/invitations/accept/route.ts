import { requireApi } from "@/lib/access";
import { endpoint, json, readBody } from "@/lib/http";
import { acceptChamberInvitation } from "@/lib/chamber-members";

export function POST(req: Request) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json(await acceptChamberInvitation(user.id, await readBody(req)));
  });
}
