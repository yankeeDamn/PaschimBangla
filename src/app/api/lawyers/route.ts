import { requireApi } from "@/lib/access";
import { endpoint, json, readBody } from "@/lib/http";
import { applyAsLawyer, verifiedLawyers } from "@/lib/lawyer-service";
export function GET() {
  return endpoint(async () => {
    await requireApi("CUSTOMER");
    return json(await verifiedLawyers());
  });
}
export function POST(req: Request) {
  return endpoint(async () =>
    json(await applyAsLawyer((await requireApi("CUSTOMER")).id, await readBody(req)), 201),
  );
}
