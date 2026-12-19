import { asc, desc, eq } from "drizzle-orm";
import { db, type Tx } from "@/db";
import {
  districts,
  representatives,
  guides,
  jurisdictions,
  mlas,
  stateGovernance,
  stations,
  trackers,
} from "@/db/schema";
export async function directory(tx?: Tx) {
  const d = tx ?? db();
  const queries = [
    d.select().from(stateGovernance).limit(1),
    d.select().from(districts).orderBy(asc(districts.name)),
    d.select().from(jurisdictions).orderBy(asc(jurisdictions.jurisdiction_name)),
    d.select().from(stations).orderBy(asc(stations.station_name)),
    d.select().from(mlas).orderBy(asc(mlas.constituency_no)),
    d.select().from(guides).orderBy(asc(guides.id)),
  ] as const;
  // A transaction has one PostgreSQL connection. Only pool-backed reads run in parallel.
  const [state, districtRows, jurisdictionRows, stationRows, mlaRows, guideRows] = tx
    ? ([
        await queries[0],
        await queries[1],
        await queries[2],
        await queries[3],
        await queries[4],
        await queries[5],
      ] as const)
    : await Promise.all(queries);
  const publishedRepresentatives = await d.select({localityId:representatives.localityId,role:representatives.role,seat:representatives.seat,name:representatives.name,contact:representatives.contact,source:representatives.source,checked:representatives.checked,sourceTitle:representatives.sourceTitle,sourceDated:representatives.sourceDated,verifiedOn:representatives.verifiedOn,mappingNote:representatives.mappingNote}).from(representatives).where(eq(representatives.status,"PUBLISHED"));
  return {
    publishedRepresentatives,
    state: state.at(0) ?? null,
    districts: districtRows,
    jurisdictions: jurisdictionRows,
    stations: stationRows,
    mlas: mlaRows,
    guides: guideRows,
  };
}
export function myTrackers(userId: string) {
  return db()
    .select()
    .from(trackers)
    .where(eq(trackers.user_id, userId))
    .orderBy(desc(trackers.updated_at));
}
export type Directory = Awaited<ReturnType<typeof directory>>;
export type District = Directory["districts"][number];
export type Tracker = typeof trackers.$inferSelect;
