import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { trackers } from "@/db/schema";
import { requireApi } from "@/lib/access";
import { endpoint, HttpError, json, readBody } from "@/lib/http";
import { saveTracker } from "@/lib/tracker-service";
type Context = { params: Promise<{ id: string }> };
export function PATCH(req: Request, { params }: Context) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    const id = z.uuid().parse((await params).id);
    const { values, revision } = z
      .strictObject({ values: z.record(z.string(), z.unknown()), revision: z.string().min(1) })
      .parse(await readBody(req));
    return json(await saveTracker(user.id, values, id, revision));
  });
}
export function DELETE(req: Request, { params }: Context) {
  return endpoint(async () => {
    const user = await requireApi("CUSTOMER");
    const id = z.uuid().parse((await params).id);
    const { revision } = z.strictObject({ revision: z.string().min(1) }).parse(await readBody(req));
    const [removed] = await db()
      .delete(trackers)
      .where(
        and(eq(trackers.user_id, user.id), eq(trackers.id, id), eq(trackers.updated_at, revision)),
      )
      .returning({ id: trackers.id });
    if (!removed) throw new HttpError(409, "Tracker unavailable or changed. Refresh your list.");
    return json(removed);
  });
}
