import { requireApi } from "@/lib/access";
import { endpoint, json, readBody } from "@/lib/http";
import { approveLawyer, lawyerApprovals } from "@/lib/lawyer-service";
export function GET() {
  return endpoint(async () => {
    await requireApi("SUPER_ADMIN");
    return json(await lawyerApprovals());
  });
}
export function PATCH(req: Request) {
  return endpoint(async () => {
    const actor=await requireApi("SUPER_ADMIN");
    return json(await approveLawyer(await readBody(req),actor.id));
  });
}
