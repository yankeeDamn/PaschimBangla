import { eq } from "drizzle-orm";
import type { Tx } from "@/db";
import { districts, guides, jurisdictions, mlas, stateGovernance, stations } from "@/db/schema";
import { schemas } from "./forms";
import { HttpError } from "./http";
import type { Resource } from "./model";

export type Fields = Record<string, unknown>;
const tables = { state: stateGovernance, districts, jurisdictions, stations, mlas, guides };
export async function persist(tx: Tx, kind: Resource, input: Fields, id?: number) {
  const stamp = { updated_at: new Date().toISOString() };
  switch (kind) {
    case "state": {
      const values = schemas.state.parse(input);
      return id
        ? tx
            .update(stateGovernance)
            .set({ ...values, ...stamp })
            .where(eq(stateGovernance.id, id))
            .returning()
        : tx
            .insert(stateGovernance)
            .values({ ...values, id: 1 })
            .returning();
    }
    case "districts": {
      const values = schemas.districts.parse(input);
      return id
        ? tx
            .update(districts)
            .set({ ...values, ...stamp })
            .where(eq(districts.id, id))
            .returning()
        : tx.insert(districts).values(values).returning();
    }
    case "jurisdictions": {
      const values = schemas.jurisdictions.parse(input);
      return id
        ? tx
            .update(jurisdictions)
            .set({ ...values, ...stamp })
            .where(eq(jurisdictions.id, id))
            .returning()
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
        ? tx
            .update(guides)
            .set({ ...values, ...stamp })
            .where(eq(guides.id, id))
            .returning()
        : tx.insert(guides).values(values).returning();
    }
  }
}
export async function remove(tx: Tx, kind: Resource, id: number) {
  const table = tables[kind];
  const [removed] = await tx.delete(table).where(eq(table.id, id)).returning({ id: table.id });
  if (!removed) throw new HttpError(404, "Record not found.");
  return removed;
}
