import { z } from "zod";
import { db } from "@/db";
import { requireApi } from "@/lib/access";
import { persist, remove } from "@/lib/admin-store";
import { endpoint, HttpError, json, readBody } from "@/lib/http";
import { resources } from "@/lib/model";
type Context = { params: Promise<{ resource: string }> };
async function change(req: Request, ctx: Context) {
  return endpoint(async () => {
    const actor = await requireApi("SUPER_ADMIN");
    const kind = z.enum(resources).parse((await ctx.params).resource);
    const input = await readBody(req);
    if (req.method === "DELETE") {
      const { id } = z.strictObject({ id: z.number().int().positive() }).parse(input);
      return json(await db().transaction((tx) => remove(tx, kind, id, actor.id)));
    }
    const shape = z.strictObject({ values: z.record(z.string(), z.unknown()) });
    const args =
      req.method === "PATCH"
        ? shape.extend({ id: z.number().int().positive() }).parse(input)
        : { ...shape.parse(input), id: undefined };
    const [row] = await db().transaction((tx) => persist(tx, kind, args.values, actor.id, args.id));
    if (!row) throw new HttpError(404, "Record not found.");
    return json(row, args.id ? 200 : 201);
  });
}
export { change as POST, change as PATCH, change as DELETE };
