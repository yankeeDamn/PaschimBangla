import { requireApi } from "@/lib/access";
import { citizenCaseBatch, citizenCaseDelete } from "@/lib/citizen-case-data";
import { deleteCitizenCases, listCitizenCases, saveCitizenCases } from "@/lib/citizen-case-service";
import { endpoint, json, readBody } from "@/lib/http";

export function GET() {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json(await listCitizenCases(user.id));
  });
}
export function POST(req: Request) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    const input = citizenCaseBatch.parse(await readBody(req, 65536));
    return json(await saveCitizenCases(user.id, input.cases));
  });
}
export function DELETE(req: Request) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    const input = citizenCaseDelete.parse(await readBody(req, 8192));
    const deleted = await deleteCitizenCases(user.id, input.ids);
    return json({ deleted: deleted > 0 });
  });
}
