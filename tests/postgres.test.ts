import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { db, getPool } from "../src/db";
import { districts, jurisdictions, stations, users, trackers } from "../src/db/schema";
import { myTrackers } from "../src/lib/directory";
import { saveTracker } from "../src/lib/tracker-service";
import { importDirectory } from "../src/lib/imports";
import { HttpError } from "../src/lib/http";
import { categories } from "../src/lib/model";

test(
  "PostgreSQL enforces private tracker ownership, map relations and atomic imports",
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
    const d = db(),
      tag = "test-" + randomUUID(),
      userIds: string[] = [];
    const districtRows = await d.select().from(districts);
    const bir = districtRows.find((v) => v.slug === "birbhum")!,
      kol = districtRows.find((v) => v.slug === "kolkata")!;
    assert.ok(bir && kol, "Migrate and seed the disposable database first.");
    const [j] = await d
      .insert(jurisdictions)
      .values({
        district_id: bir.id,
        jurisdiction_name: tag,
        head_designation: "Superintendent of Police (SP)",
      })
      .returning();
    try {
      for (const name of ["one", "two"]) {
        const [u] = await d
          .insert(users)
          .values({ name, email: name + tag + "@example.invalid", password_hash: "unused" })
          .returning();
        userIds.push(u.id);
      }
      const [s] = await d
        .insert(stations)
        .values({ district_id: bir.id, jurisdiction_id: j.id, station_name: tag })
        .returning();
      const input = {
        district_id: bir.id,
        police_station_id: s.id,
        category: categories[0],
        title: "Private test",
        status: "PENDING",
        filed_date: "2026-12-01",
        next_followup_date: null,
        reference_number: tag,
        notes: "Personal",
        completed_checklist_steps: [1],
      };
      const row = await saveTracker(userIds[0], input);
      assert.ok(row.guide_snapshot?.steps.length);
      assert.deepEqual(row.completed_checklist_steps, [1]);
      assert.equal((await myTrackers(userIds[1])).length, 0);
      await assert.rejects(
        saveTracker(userIds[1], input, row.id, row.updated_at),
        (e: unknown) => e instanceof HttpError && e.status === 404,
      );
      await assert.rejects(saveTracker(userIds[0], { ...input, district_id: kol.id }));
      await assert.rejects(saveTracker(userIds[0], { ...input, completed_checklist_steps: [999] }));
      const edited = await saveTracker(
        userIds[0],
        { ...input, status: "RESOLVED" },
        row.id,
        row.updated_at,
      );
      assert.equal(edited.status, "RESOLVED");
      await assert.rejects(
        saveTracker(userIds[0], input, row.id, row.updated_at),
        (e: unknown) => e instanceof HttpError && e.status === 409,
      );

      const records = [
        {
          district_slug: bir.slug,
          jurisdiction_name: tag,
          station_name: tag,
          officer_in_charge: "Updated",
        },
        { district_slug: bir.slug, jurisdiction_name: tag, station_name: tag + "-new" },
      ];
      const file = {
        resource: "stations",
        format: "json",
        content: JSON.stringify(records),
      } as const;
      const preview = await importDirectory({ ...file, mode: "preview" });
      assert.deepEqual(
        preview.rows.map((r) => r.action),
        ["Update", "Insert"],
      );
      await d.update(stations).set({ address: "Concurrent change" }).where(eq(stations.id, s.id));
      await assert.rejects(
        importDirectory({ ...file, mode: "commit", revision: preview.revision! }),
        (e: unknown) => e instanceof HttpError && e.status === 409,
      );
      const again = await importDirectory({ ...file, mode: "preview" });
      assert.equal(
        (await importDirectory({ ...file, mode: "commit", revision: again.revision! })).saved,
        2,
      );
      const bad = {
        ...file,
        content: JSON.stringify([records[0], { ...records[1], district_slug: "absent" }]),
      };
      assert.equal((await importDirectory({ ...bad, mode: "preview" })).revision, null);
      await assert.rejects(importDirectory({ ...bad, mode: "commit", revision: again.revision! }));
      await d.delete(stations).where(eq(stations.id, s.id));
      const [survives] = await d.select().from(trackers).where(eq(trackers.id, row.id));
      assert.equal(survives.police_station_id, null);
      assert.equal(survives.reference_number, tag);
    } finally {
      if (userIds.length) await d.delete(users).where(inArray(users.id, userIds));
      await d.delete(jurisdictions).where(eq(jurisdictions.id, j.id));
      await getPool().end();
    }
  },
);
