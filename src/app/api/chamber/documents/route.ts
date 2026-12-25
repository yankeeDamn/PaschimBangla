import { requireApi } from "@/lib/access";
import { endpoint, json, readBody } from "@/lib/http";
import { changeChamberDocument, listChamberDocuments } from "@/lib/chamber-documents";

export function GET() {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json({ documents: await listChamberDocuments(user.id) });
  });
}

export function POST(req: Request) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    return json(await changeChamberDocument(user.id, user.id, await readBody(req)), 200);
  });
}