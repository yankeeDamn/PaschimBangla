import { eq } from "drizzle-orm";
import type { Tx } from "@/db";
import { districts, guides, jurisdictions, mlas, platformAudit, stateGovernance, stations } from "@/db/schema";
import { schemas } from "./forms";
import { HttpError } from "./http";
import type { Resource } from "./model";

export type Fields = Record<string, unknown>;
const tables = { state: stateGovernance, districts, jurisdictions, stations, mlas, guides };

async function recordAdminEvent(
  tx: Tx,
  actorId: string,
  kind: Resource,
  id: number,
  action: "CREATE" | "UPDATE" | "DELETE",
) {
  // Keep the audit record free of directory values and personal/contact data.
  await tx.insert(platformAudit).values({
    actor: actorId,
    subject: `${kind}:${id}`,
    event: `ADMIN_DIRECTORY_${action}`,
  });
}

export async function persist(
  tx: Tx,
  kind: Resource,
  input: Fields,
  actorId: string,
  id?: number,
) {
  const stamp = { updated_at: new Date().toISOString() };
  const rows = await (async () => {
    switch (kind) {
      case "state": {
        const values = schemas.state.parse(input);
        return id
          ? tx.update(stateGovernance).set({ ...values, ...stamp }).where(eq(stateGovernance.id, id)).returning()
          : tx.insert(stateGovernance).values({ ...values, id: 1 }).returning();
      }
      case "districts": {
        const values = schemas.districts.parse(input);
        return id
          ? tx.update(districts).set({ ...values, ...stamp }).where(eq(districts.id, id)).returning()
          : tx.insert(districts).values(values).returning();
      }
      case "jurisdictions": {
        const values = schemas.jurisdictions.parse(input);
        return id
          ? tx.update(jurisdictions).set({ ...values, ...stamp }).where(eq(jurisdictions.id, id)).returning()
          : tx.insert(jurisdictions).values(values).returning();
      }
      case "stations": {
        const values = schemas.stations.parse(input);
        return id
          ? tx.update(stations).set(values).where(eq(stations.id, id)).returning()
          : tx.insert(stations).values(values).returning();
      }
      case "mlas": {
        const values = schemas.mlas.parse(input);
        return id
          ? tx.update(mlas).set(values).where(eq(mlas.id, id)).returning()
          : tx.insert(mlas).values(values).returning();
      }
      case "guides": {
        const values = schemas.guides.parse(input);
        return id
          ? tx.update(guides).set({ ...values, ...stamp }).where(eq(guides.id, id)).returning()
          : tx.insert(guides).values(values).returning();
      }
    }
  })();

  const row = rows[0];
  if (row) {
    const rowId = Number(row.id);
    await recordAdminEvent(tx, actorId, kind, rowId, id ? "UPDATE" : "CREATE");
  }
  return rows;
}

export async function remove(tx: Tx, kind: Resource, id: number, actorId: string) {
  const table = tables[kind];
  const [removed] = await tx.delete(table).where(eq(table.id, id)).returning({ id: table.id });
  if (!removed) throw new HttpError(404, "Record not found.");
  await recordAdminEvent(tx, actorId, kind, removed.id, "DELETE");
  return removed;
}
