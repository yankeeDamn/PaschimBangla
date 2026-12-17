import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { lawyers, legalConsultations as bookings, trackers, users } from "@/db/schema";
import { HttpError } from "./http";
import {
  caseCategories,
  consultationSlots,
  futureSlot,
  type ConsultationStatus,
} from "./legal-model";
import { verifiedOwner } from "./lawyer-service";

function publicBookingAllowed(): boolean { return false; }

const booking = z.strictObject({
  lawyerId: z.uuid(),
  trackerId: z.uuid().nullable().optional(),
  caseCategory: z.enum(caseCategories),
  preferredDate: z.iso.date(),
  preferredSlot: z.enum(consultationSlots),
  caseSummary: z.string().trim().max(2000).nullable().optional(),
});
export async function bookConsultation(citizenId: string, input: unknown) {
  // Defense in depth: no caller may create a public booking before compliance review.
  if (!publicBookingAllowed()) throw new HttpError(403, "New consultations are paused pending independent professional review.");
  const values = booking.parse(input);
  if (!futureSlot(values.preferredDate, values.preferredSlot))
    throw new HttpError(422, "Choose a future slot in India Standard Time.");
  return db().transaction(async (tx) => {
    const [lawyer] = await tx
      .select({ id: lawyers.id, userId: lawyers.userId })
      .from(lawyers)
      .where(and(eq(lawyers.id, values.lawyerId), eq(lawyers.status, "VERIFIED")))
      .for("share");
    if (!lawyer) throw new HttpError(404, "This advocate is no longer listed.");
    if (lawyer.userId === citizenId)
      throw new HttpError(422, "Choose another advocate for your consultation.");
    if (values.trackerId) {
      const [tracker] = await tx
        .select({ id: trackers.id })
        .from(trackers)
        .where(and(eq(trackers.id, values.trackerId), eq(trackers.user_id, citizenId)))
        .for("share");
      if (!tracker) throw new HttpError(404, "Choose a tracker from your own records.");
    }
    const [taken] = await tx
      .select({ id: bookings.id })
      .from(bookings)
      .where(
        and(
          eq(bookings.lawyerId, lawyer.id),
          eq(bookings.preferredDate, values.preferredDate),
          eq(bookings.preferredSlot, values.preferredSlot),
          eq(bookings.status, "CONFIRMED"),
        ),
      );
    if (taken) throw new HttpError(409, "This slot is already confirmed. Choose another time.");
    const [row] = await tx
      .insert(bookings)
      .values({ ...values, citizenId })
      .onConflictDoNothing()
      .returning({ id: bookings.id, status: bookings.status });
    if (!row) throw new HttpError(409, "You already have a request for this advocate and slot.");
    return row;
  });
}
export type ConsultationView = "citizen" | "lawyer";
export async function listConsultations(userId: string, view: ConsultationView) {
  return db().transaction(async (tx) => {
    const scope =
      view === "citizen"
        ? eq(bookings.citizenId, userId)
        : eq(bookings.lawyerId, (await verifiedOwner(tx, userId)).id);
    return tx
      .select({
        id: bookings.id,
        citizenName: users.name,
        lawyerName: lawyers.fullName,
        status: bookings.status,
        caseCategory: bookings.caseCategory,
        caseSummary: bookings.caseSummary,
        preferredDate: bookings.preferredDate,
        preferredSlot: bookings.preferredSlot,
        tracker: { title: trackers.title, reference: trackers.reference_number },
      })
      .from(bookings)
      .innerJoin(lawyers, eq(bookings.lawyerId, lawyers.id))
      .innerJoin(users, eq(bookings.citizenId, users.id))
      .leftJoin(
        trackers,
        and(eq(trackers.id, bookings.trackerId), eq(trackers.user_id, bookings.citizenId)),
      )
      .where(scope)
      .orderBy(desc(bookings.preferredDate), asc(bookings.preferredSlot), asc(bookings.id));
  });
}
export type ConsultationEntry = Awaited<ReturnType<typeof listConsultations>>[number];
export async function changeConsultation(userId: string, view: ConsultationView, input: unknown) {
  const { id, status } = z
    .strictObject({ id: z.uuid(), status: z.enum(["CONFIRMED", "COMPLETED", "CANCELLED"]) })
    .parse(input);
  if (view === "citizen" && status !== "CANCELLED")
    throw new HttpError(403, "Only the handling advocate can make this change.");
  const from: ConsultationStatus[] =
    status === "CONFIRMED"
      ? ["REQUESTED"]
      : status === "COMPLETED"
        ? ["CONFIRMED"]
        : ["REQUESTED", "CONFIRMED"];
  return db()
    .transaction(async (tx) => {
      const scope =
        view === "citizen"
          ? eq(bookings.citizenId, userId)
          : eq(bookings.lawyerId, (await verifiedOwner(tx, userId)).id);
      const [row] = await tx
        .update(bookings)
        .set({ status })
        .where(and(scope, eq(bookings.id, id), inArray(bookings.status, from)))
        .returning({ id: bookings.id, status: bookings.status });
      if (!row) throw new HttpError(409, "This request is unavailable or its status has changed.");
      return row;
    })
    .catch((error) => {
      if (error.cause?.constraint === "consultations_confirmed_slot")
        throw new HttpError(409, "Another consultation is already confirmed for this slot.");
      throw error;
    });
}
