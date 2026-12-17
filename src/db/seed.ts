import "dotenv/config";
import { inArray } from "drizzle-orm";
import { db, getPool } from "./index";
import {
  districts,
  guides,
  jurisdictions,
  lawyers,
  mlas,
  stateGovernance,
  stations,
  users,
} from "./schema";
import { expansionUnits } from "../data/statewide-police";
import { firstAdvocate } from "../data/first-advocate";
import { districtSeed } from "../data/districts";
import { guideSeed, officeContacts, policeSeed, stateSeed, stationSeed } from "../data/starter";
import assembly from "../data/assembly.json";
import boundaries from "../data/west-bengal.geo.json";
import { hashPassword } from "../lib/password";
import type { Role } from "../lib/model";

async function seed() {
  const keys = new Set(boundaries.features.map((f) => f.properties.district));
  if (
    keys.size !== 23 ||
    districtSeed.length !== keys.size ||
    districtSeed.some((d) => !keys.delete(d.geojson_key))
  )
    throw new Error("District boundary keys do not match.");
  const accounts: [string, string, Role, string][] = [
    ["admin@banglatrack.in", "BanglaTrack Admin", "SUPER_ADMIN", "SEED_ADMIN_PASSWORD"],
    ["citizen@banglatrack.in", "Demo Citizen", "CUSTOMER", "SEED_CUSTOMER_PASSWORD"],
  ];
  await db().transaction(async (tx) => {
    const existing = await tx
      .select({ email: users.email, role: users.role })
      .from(users)
      .where(
        inArray(
          users.email,
          accounts.map((a) => a[0]),
        ),
      );
    for (const [email, name, role, env] of accounts) {
      const account = existing.find((u) => u.email === email);
      if (account && account.role !== role)
        throw new Error("Reserved seed identity has an unexpected role: " + email);
      if (account) continue;
      const password = process.env[env];
      if (
        !password ||
        password.length < 14 ||
        process.env.SEED_ADMIN_PASSWORD === process.env.SEED_CUSTOMER_PASSWORD
      )
        throw new Error("Supply distinct private seed passwords of at least 14 characters.");
      await tx
        .insert(users)
        .values({ email, name, role, password_hash: await hashPassword(password) });
    }
    await tx.insert(stateGovernance).values(stateSeed).onConflictDoNothing();
    await tx
      .insert(districts)
      .values(districtSeed.map((d) => ({ ...d, ...officeContacts[d.slug] })))
      .onConflictDoNothing();
    await tx.insert(lawyers).values(firstAdvocate).onConflictDoNothing({ target: lawyers.id });
    const districtsBySlug = new Map((await tx.select().from(districts)).map((d) => [d.slug, d.id]));
    const lookup = (slug: string) => {
      const id = districtsBySlug.get(slug);
      if (!id) throw new Error("Missing seed district: " + slug);
      return id;
    };
    for (const { slug, ...j } of policeSeed) {
      await tx
        .insert(jurisdictions)
        .values({ ...j, district_id: lookup(slug) })
        .onConflictDoNothing();
    }
    const units = await tx.select().from(jurisdictions);
    for (const { slug, ...station } of stationSeed) {
      const district_id = lookup(slug);
      const name = policeSeed.find((s) => s.slug === slug)?.jurisdiction_name;
      const unit = units.find((u) => u.district_id === district_id && u.jurisdiction_name === name);
      if (!unit) throw new Error("Missing seed jurisdiction for " + slug);
      await tx
        .insert(stations)
        .values({ ...station, district_id, jurisdiction_id: unit.id })
        .onConflictDoNothing();
    }
    for (const unit of expansionUnits) {
      const district_id = lookup(unit.slug);
      await tx.insert(jurisdictions).values({district_id,jurisdiction_name:unit.name,head_designation:unit.slug==="paschim-bardhaman" ? "Commissioner of Police (CP)" : "Superintendent of Police (SP)"}).onConflictDoNothing();
      const jurisdiction = (await tx.select().from(jurisdictions)).find(j=>j.district_id===district_id && j.jurisdiction_name===unit.name);
      if (!jurisdiction) throw new Error("Missing expansion jurisdiction");
      for (const [station_name,phone] of unit.stations) {
        await tx.insert(stations).values({district_id,jurisdiction_id:jurisdiction.id,station_name,landline:phone.startsWith("0")?phone:null,mobile:phone && !phone.startsWith("0")?phone:null}).onConflictDoNothing();
      }
    }
    await tx
      .insert(mlas)
      .values(
        assembly.map(({ district_slug, ...row }) => ({
          ...row,
          district_id: lookup(district_slug),
        })),
      )
      .onConflictDoNothing();
    await tx.insert(guides).values(guideSeed).onConflictDoNothing();
  });
  console.log("BanglaTrack starter directory and accounts are ready.");
}
seed()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (process.env.DATABASE_URL) await getPool().end();
  });
