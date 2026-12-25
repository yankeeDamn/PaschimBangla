import { requireApi } from "@/lib/access";
import { endpoint, json, readBody } from "@/lib/http";
import { createChamberInvitation, listChamberMembers, updateChamberMember, revokeChamberInvitation } from "@/lib/chamber-members";

export function GET() {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json(await listChamberMembers(user.id));
  });
}

export function POST(req: Request) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json(await createChamberInvitation(user.id, await readBody(req)), 201);
  });
}

export function PATCH(req: Request) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json(await updateChamberMember(user.id, await readBody(req)));
  });
}

export function DELETE(req: Request) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json(await revokeChamberInvitation(user.id, await readBody(req)));
  });
}
