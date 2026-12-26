import { requireApi } from "@/lib/access";
import { endpoint, json, readBody } from "@/lib/http";
import { staffWorkspace, updateAssignedStaffTask } from "@/lib/chamber-staff";

export function GET() {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json(await staffWorkspace(user.id));
  });
}

export function PATCH(req: Request) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json(await updateAssignedStaffTask(user.id, await readBody(req)));
  });
}
