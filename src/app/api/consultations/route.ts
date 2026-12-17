import { requireApi } from "@/lib/access";
import { endpoint, HttpError, json, readBody } from "@/lib/http";
import {
  bookConsultation,
  changeConsultation,
  listConsultations,
} from "@/lib/consultation-service";
function view(req: Request) {
  const v = new URL(req.url).searchParams.get("view") ?? "citizen";
  if (v !== "lawyer" && v !== "citizen") throw new HttpError(400, "Unknown consultation view.");
  return v;
}
export function GET(req: Request) {
  return endpoint(async () =>
    json(await listConsultations((await requireApi("CUSTOMER")).id, view(req))),
  );
}
export function POST(req: Request) {
  return endpoint(async () =>
    json(await bookConsultation((await requireApi("CUSTOMER")).id, await readBody(req)), 201),
  );
}
export function PATCH(req: Request) {
  return endpoint(async () =>
    json(
      await changeConsultation((await requireApi("CUSTOMER")).id, view(req), await readBody(req)),
    ),
  );
}
