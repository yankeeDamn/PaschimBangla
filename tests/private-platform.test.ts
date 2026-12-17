import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { db, getPool } from "../src/db";
import {
  users,
  lawyers,
  purchases,
  noticeReviews,
  chamberClients,
  platformAudit,
} from "../src/db/schema";
import { chamber, saveChamber } from "../src/lib/chamber";
import { submitNotice, decideNotice } from "../src/lib/notice-review";
import { ownedPurchase, reconcile } from "../src/lib/billing";
test(
  "Isolate chambers, reconcile repeat payment events, enforce expiry and require assigned notice reviewer",
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
    const d = db(),
      tag = randomUUID();
    const people = await d
      .insert(users)
      .values(
        ["owner", "other", "citizen"].map((name) => ({
          name,
          email: name + tag + "@example.invalid",
          password_hash: "test-only",
        })),
      )
      .returning();
    const [first, second, citizen] = people,
      ids = people.map((p) => p.id),
      order = randomUUID();
    const original = globalThis.fetch;
    try {
      await d
        .insert(lawyers)
        .values(
          [first, second].map((u) => ({
            userId: u.id,
            fullName: u.name,
            barAssociation: "Fixture",
            courtJurisdiction: "Fixture",
            district: "Birbhum",
            practiceAreas: ["Fixture"],
            latitude: 24,
            longitude: 87,
            status: "VERIFIED" as const,
          })),
        );
      await assert.rejects(chamber(first.id));
      await d
        .insert(purchases)
        .values({
          owner: first.id,
          id: order,
          amount: 799,
          product: "CHAMBER_PRO",
        });
      await assert.rejects(ownedPurchase(second.id, order));
      process.env.CASHFREE_SANDBOX_APP_ID = "test";
      process.env.CASHFREE_SANDBOX_SECRET = "test";
      globalThis.fetch = async () =>
        Response.json({
          order_id: order,
          order_currency: "INR",
          order_amount: 799,
          order_status: "PAID",
        });
      await Promise.all([reconcile(order), reconcile(order)]);
      assert.equal(
        (
          await d
            .select()
            .from(platformAudit)
            .where(eq(platformAudit.subject, order))
        ).length,
        1,
      );
      await saveChamber(first.id, {
        action: "client",
        name: "Private",
        phone: null,
        intake: {},
      });
      const data = await chamber(first.id);
      assert.equal(data.people.length, 1);
      await d
        .insert(purchases)
        .values({
          owner: second.id,
          id: randomUUID(),
          amount: 799,
          product: "CHAMBER_PRO",
          state: "PAID",
          starts: new Date(Date.now() - 60000),
          expires: new Date(Date.now() + 60000),
        });
      assert.equal((await chamber(second.id)).people.length, 0);
      await assert.rejects(
        saveChamber(second.id, {
          action: "client",
          id: data.people[0].id,
          name: "Changed",
          phone: null,
          intake: {},
        }),
      );
      await d
        .update(purchases)
        .set({ expires: new Date(0) })
        .where(eq(purchases.id, order));
      await assert.rejects(chamber(first.id));
      await d
        .update(purchases)
        .set({ state: "REFUNDED", expires: new Date(Date.now() + 60000) })
        .where(eq(purchases.id, order));
      await assert.rejects(chamber(first.id));
      await submitNotice(citizen.id, {
        email: first.email,
        draft: "Private draft",
        consent: "on",
      });
      const [notice] = await d
        .select()
        .from(noticeReviews)
        .where(eq(noticeReviews.owner, citizen.id));
      const decision = {
        id: notice.id,
        state: "APPROVED",
        feedback: "Reviewed",
      };
      await assert.rejects(decideNotice(second.id, decision));
      await decideNotice(first.id, decision);
      await assert.rejects(decideNotice(first.id, decision));
    } finally {
      globalThis.fetch = original;
      await d.delete(platformAudit).where(inArray(platformAudit.actor, ids));
      await d.delete(platformAudit).where(eq(platformAudit.subject, order));
      await d.delete(noticeReviews).where(eq(noticeReviews.owner, citizen.id));
      await d.delete(chamberClients).where(inArray(chamberClients.owner, ids));
      await d.delete(purchases).where(inArray(purchases.owner, ids));
      await d.delete(lawyers).where(inArray(lawyers.userId, ids));
      await d.delete(users).where(inArray(users.id, ids));
      await getPool().end();
    }
  },
);
