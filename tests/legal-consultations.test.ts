import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DistrictMap } from "../src/components/map";
import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { db, getPool } from "../src/db";
import { districts, lawyers, legalConsultations, trackers, users } from "../src/db/schema";
import { firstAdvocate } from "../src/data/first-advocate";
import { futureSlot, sameAdvocateName } from "../src/lib/legal-model";
import { unproject, project, districtContains } from "../src/lib/map-geometry";
import {
  applyAsLawyer,
  approveLawyer,
  lawyerApprovals,
  setAvailability,
  verifiedLawyers,
} from "../src/lib/lawyer-service";
import {
  bookConsultation,
  changeConsultation,
  listConsultations,
} from "../src/lib/consultation-service";
import { HttpError } from "../src/lib/http";

test("the server renders the chamber pin title before the atlas hydrates", () => {
  const markup = renderToStaticMarkup(
    createElement(DistrictMap, { advocates: [firstAdvocate], onSelect() {} }),
  );
  assert.ok(markup.includes("<title>Advocate Suraj Lala · Birbhum</title>"));
});

test("atlas chamber pin round-trip and India time slot boundary", () => {
  const { latitude, longitude } = firstAdvocate;
  const point = unproject(...project([longitude, latitude]));
  assert.ok(
    Math.abs(point.latitude - latitude) < 1e-8 && Math.abs(point.longitude - longitude) < 1e-8,
  );
  assert.ok(districtContains("Birbhum", longitude, latitude));
  assert.equal(districtContains("Kolkata", longitude, latitude), false);
  assert.ok(sameAdvocateName("Advocate Suraj Lala", "Adv. Suraj  Lala"));
  assert.ok(futureSlot("2030-01-01", "09:00", Date.parse("2030-01-01T03:29:59Z")));
  assert.equal(futureSlot("2030-01-01", "09:00", Date.parse("2030-01-01T03:30:00Z")), false);
});
test(
  "restricted discovery and booking, manual account linking, historical tracker privacy and competing confirmations",
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
    const database = db(),
      tag = randomUUID(),
      userIds: string[] = [],
      listingIds: string[] = [];
    const http = (status: number) => (err: unknown) =>
      err instanceof HttpError && err.status === status;
    try {
      const [citizen, other, advocate, secondLawyer] = await database
        .insert(users)
        .values(
          ["citizen", "other", "advocate", "second"].map((name) => ({
            name,
            email: name + tag + "@example.invalid",
            password_hash: "unused",
          })),
        )
        .returning();
      userIds.push(citizen.id, other.id, advocate.id, secondLawyer.id);
      const [bir] = await database.select().from(districts).where(eq(districts.slug, "birbhum"));
      const [tracker] = await database
        .insert(trackers)
        .values({
          user_id: citizen.id,
          district_id: bir.id,
          category: "General Diary (GD) / FIR",
          reference_number: tag,
          title: "Private tracker",
          notes: "Private notes",
          filed_date: "2026-01-01",
        })
        .returning();
      const { id: seedId, status, ...details } = firstAdvocate;
      assert.deepEqual(await verifiedLawyers(), []);
      const [seed] = await database.select().from(lawyers).where(eq(lawyers.id, seedId));
      assert.ok(seed, "Existing advocate record must be preserved");
      const [listing] = await database
        .insert(lawyers)
        .values({ ...details, fullName: "Advocate " + tag, status })
        .returning();
      listingIds.push(listing.id);
      const app = {
        ...details,
        fullName: tag,
        barCouncilId: "TEST/" + tag,
        chamberAddress: null,
        consultationFeeInr: null,
        phoneWhatsapp: null,
      };
      await assert.rejects(applyAsLawyer(advocate.id, { ...app, district: "Kolkata" }), http(422));
      const pending = await applyAsLawyer(advocate.id, app);
      listingIds.push(pending.id);
      assert.ok((await lawyerApprovals()).pending.some((r) => r.id === pending.id));
      assert.ok(!(await verifiedLawyers()).some((r) => r.id === pending.id));
      await assert.rejects(setAvailability(advocate.id, { isAvailableNow: true }), http(403));
      await assert.rejects(listConsultations(advocate.id, "lawyer"), http(403));
      const input = {
        lawyerId: listing.id,
        trackerId: tracker.id,
        caseCategory: "Civil matters & notices",
        preferredDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        preferredSlot: "11:00",
        caseSummary: "Review the notice.",
      };
      await assert.rejects(bookConsultation(other.id, input), http(403));
      await assert.rejects(bookConsultation(citizen.id, input), http(403));
      await assert.rejects(bookConsultation(citizen.id, { ...input, lawyerId: pending.id }), http(403));
      assert.deepEqual(await listConsultations(citizen.id, "citizen"), []);
      // Seed historical requests directly in the isolated test database; no production bypass.
      const [one, two] = await database.insert(legalConsultations).values([
        { ...input, citizenId: citizen.id },
        { ...input, citizenId: other.id, trackerId: null },
      ]).returning();
      await assert.rejects(
        approveLawyer({ applicationId: pending.id, listingId: seedId }),
        http(409),
      );
      assert.deepEqual(await approveLawyer({ applicationId: pending.id, listingId: listing.id }), {
        id: listing.id,
      });
      const independent = await applyAsLawyer(secondLawyer.id, {
        ...app,
        fullName: "Other advocate",
        barCouncilId: "OTHER/" + tag,
      });
      listingIds.push(independent.id);
      await approveLawyer({ applicationId: independent.id, listingId: null });
      assert.deepEqual(await listConsultations(secondLawyer.id, "lawyer"), []);
      await assert.rejects(
        changeConsultation(secondLawyer.id, "lawyer", { id: one.id, status: "CONFIRMED" }),
        http(409),
      );
      assert.deepEqual(await setAvailability(advocate.id, { isAvailableNow: true }), {
        isAvailableNow: true,
      });
      const inbox = await listConsultations(advocate.id, "lawyer");
      assert.equal(inbox.length, 2);
      assert.deepEqual(inbox.find((r) => r.id === one.id)?.tracker, {
        title: tracker.title,
        reference: tag,
      });
      assert.deepEqual(
        (await listConsultations(citizen.id, "citizen")).map((r) => r.id),
        [one.id],
      );
      await assert.rejects(
        changeConsultation(other.id, "citizen", { id: one.id, status: "CANCELLED" }),
        http(409),
      );
      await assert.rejects(
        changeConsultation(citizen.id, "citizen", { id: one.id, status: "CONFIRMED" }),
        http(403),
      );
      await assert.rejects(
        changeConsultation(advocate.id, "lawyer", { id: one.id, status: "COMPLETED" }),
        http(409),
      );
      const decisions = await Promise.allSettled(
        [one, two].map((r) =>
          changeConsultation(advocate.id, "lawyer", { id: r.id, status: "CONFIRMED" }),
        ),
      );
      assert.equal(decisions.filter((r) => r.status === "fulfilled").length, 1);
      const active = (await listConsultations(advocate.id, "lawyer")).find(
        (r) => r.status === "CONFIRMED",
      )!;
      await changeConsultation(advocate.id, "lawyer", { id: active.id, status: "COMPLETED" });
      const remaining = active.id === one.id ? two : one;
      await changeConsultation(remaining.id === one.id ? citizen.id : other.id, "citizen", {
        id: remaining.id,
        status: "CANCELLED",
      });
      assert.deepEqual(
        (await listConsultations(advocate.id, "lawyer")).map((r) => r.status).sort(),
        ["CANCELLED", "COMPLETED"],
      );
      await database.delete(trackers).where(eq(trackers.id, tracker.id));
      assert.equal((await listConsultations(citizen.id, "citizen"))[0].tracker, null);
      await database.update(lawyers).set({ status: "SUSPENDED" }).where(eq(lawyers.id, listing.id));
      await assert.rejects(listConsultations(advocate.id, "lawyer"), http(403));
      await assert.rejects(bookConsultation(citizen.id, { ...input, trackerId: null }), http(403));
    } finally {
      if (listingIds.length) {
        await database
          .delete(legalConsultations)
          .where(inArray(legalConsultations.lawyerId, listingIds));
        await database.delete(lawyers).where(inArray(lawyers.id, listingIds));
      }
      if (userIds.length) await database.delete(users).where(inArray(users.id, userIds));
      await getPool().end();
    }
  },
);
