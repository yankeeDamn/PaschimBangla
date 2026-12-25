import { requireApi } from "@/lib/access";
import { endpoint, json, readBody } from "@/lib/http";
import { createChamberTask, listChamberTasks, updateChamberTask } from "@/lib/chamber-tasks";

export function GET() {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json({ tasks: await listChamberTasks(user.id) });
  });
}

export function POST(req: Request) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json(await createChamberTask(user.id, await readBody(req)), { status: 201 });
  });
}

export function PATCH(req: Request) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json(await updateChamberTask(user.id, await readBody(req)));
  });
}
