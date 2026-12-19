import { platformAudit } from "@/db/schema";
import { and, asc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db, type Tx } from "@/db";
import { districts, lawyers, users } from "@/db/schema";
import { HttpError } from "./http";
import { sameAdvocateName } from "./legal-model";
import { districtContains } from "./map-geometry";

const name = z.string().trim().min(2).max(160);
const line = z.string().trim().min(1).max(300).nullable();
const application = z.strictObject({
  fullName: name,
  district: name,
  barAssociation: name,
  courtJurisdiction: name,
  barCouncilId: z
    .string()
    .max(100)
    .transform((s) => s.toUpperCase().replace(/\s+/g, ""))
    .pipe(
      z
        .string()
        .min(3)
        .max(80)
        .regex(/[\p{L}\d]/u),
    ),
  practiceAreas: z
    .array(z.string().trim().min(2).max(100))
    .min(1)
    .max(12)
    .transform((v) => [...new Set(v)]),
  subDivision: line,
  chamberAddress: line,
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  portfolioUrl: z
    .url({ protocol: /^https?$/ })
    .max(1500)
    .nullable(),
  consultationFeeInr: z.number().int().nonnegative().max(2147483647).nullable(),
  phoneWhatsapp: z
    .string()
    .trim()
    .regex(/^\+?[\d ()-]{7,20}$/)
    .refine((s) => s.replace(/\D/g, "").length >= 7, "Enter a telephone number.")
    .nullable(),
});
const publicFields = {
  id: lawyers.id,
  fullName: lawyers.fullName,
  district: lawyers.district,
  subDivision: lawyers.subDivision,
  barAssociation: lawyers.barAssociation,
  courtJurisdiction: lawyers.courtJurisdiction,
  practiceAreas: lawyers.practiceAreas,
  chamberAddress: lawyers.chamberAddress,
  latitude: lawyers.latitude,
  longitude: lawyers.longitude,
  portfolioUrl: lawyers.portfolioUrl,
  consultationFeeInr: lawyers.consultationFeeInr,
  isAvailableNow: lawyers.isAvailableNow,
};
export async function verifiedLawyers() {
  // Public discovery is deliberately disabled until independent professional-conduct review.
  // Keep the typed query shape for existing atlas consumers without reading or exposing profiles.
  const query = db().select(publicFields).from(lawyers);
  return [] as Awaited<typeof query>;
}
export type DirectoryLawyer = Awaited<ReturnType<typeof verifiedLawyers>>[number];
export function lawyerDistricts() {
  return db()
    .select({ name: districts.name, key: districts.geojson_key })
    .from(districts)
    .orderBy(asc(districts.name));
}
export async function ownLawyer(userId: string) {
  const [row] = await db()
    .select({
      fullName: lawyers.fullName,
      status: lawyers.status,
      isAvailableNow: lawyers.isAvailableNow,
    })
    .from(lawyers)
    .where(eq(lawyers.userId, userId));
  return row ?? null;
}
export async function applyAsLawyer(userId: string, input: unknown) {
  const values = application.parse(input);
  return db().transaction(async (tx) => {
    const [d] = await tx
      .select({ key: districts.geojson_key })
      .from(districts)
      .where(eq(districts.name, values.district));
    if (!d || !districtContains(d.key, values.longitude, values.latitude))
      throw new HttpError(422, "Place your chamber pin inside the selected district.");
    const [row] = await tx
      .insert(lawyers)
      .values({ ...values, userId })
      .onConflictDoNothing()
      .returning({ id: lawyers.id, status: lawyers.status });
    if (!row)
      throw new HttpError(409, "An application already exists for this account or Bar Council ID.");
    return row;
  });
}
export async function verifiedOwner(tx: Tx, userId: string) {
  const [row] = await tx
    .select({ id: lawyers.id })
    .from(lawyers)
    .where(and(eq(lawyers.userId, userId), eq(lawyers.status, "VERIFIED")))
    .for("share");
  if (!row) throw new HttpError(403, "A verified advocate account is required.");
  return row;
}
export async function setAvailability(userId: string, input: unknown) {
  const values = z.strictObject({ isAvailableNow: z.boolean() }).parse(input);
  const [row] = await db()
    .update(lawyers)
    .set(values)
    .where(and(eq(lawyers.userId, userId), eq(lawyers.status, "VERIFIED")))
    .returning({ isAvailableNow: lawyers.isAvailableNow });
  if (!row) throw new HttpError(403, "A verified advocate account is required.");
  return row;
}
export async function lawyerApprovals() {
  const [pending, unclaimed, directory] = await Promise.all([
    db()
      .select({
        ...publicFields,
        barCouncilId: lawyers.barCouncilId,
        email: users.email,
        phoneWhatsapp: lawyers.phoneWhatsapp,
      })
      .from(lawyers)
      .innerJoin(users, eq(lawyers.userId, users.id))
      .where(eq(lawyers.status, "PENDING"))
      .orderBy(asc(lawyers.fullName)),
    db()
      .select({ id: lawyers.id, fullName: lawyers.fullName, district: lawyers.district })
      .from(lawyers)
      .where(and(isNull(lawyers.userId), eq(lawyers.status, "VERIFIED"))),
    db().select({ ...publicFields, status: lawyers.status, barCouncilId: lawyers.barCouncilId, userId: lawyers.userId }).from(lawyers).orderBy(asc(lawyers.fullName)),
  ]);
  return { pending, unclaimed, directory };
}
export type Approvals = Awaited<ReturnType<typeof lawyerApprovals>>;
export async function approveLawyer(input: unknown, actor?: string) {
  const { applicationId, listingId } = z
    .strictObject({ applicationId: z.uuid(), listingId: z.uuid().nullable() })
    .parse(input);
  return db().transaction(async (tx) => {
    const [app] = await tx
      .select()
      .from(lawyers)
      .where(and(eq(lawyers.id, applicationId), eq(lawyers.status, "PENDING")))
      .for("update");
    if (!app?.userId) throw new HttpError(409, "This application is no longer pending.");
    if (!listingId) {
      await tx.update(lawyers).set({ status: "VERIFIED" }).where(eq(lawyers.id, app.id));
      await tx.insert(platformAudit).values({ actor, subject: app.id, event: "ADVOCATE_VERIFIED" });
      return { id: app.id };
    }
    const [listing] = await tx
      .select()
      .from(lawyers)
      .where(and(eq(lawyers.id, listingId), eq(lawyers.status, "VERIFIED"), isNull(lawyers.userId)))
      .for("update");
    if (
      !listing ||
      listing.district !== app.district ||
      !sameAdvocateName(app.fullName, listing.fullName)
    )
      throw new HttpError(409, "This listing cannot be linked to this application.");
    // Only a reviewer can link an existing listing. Its ID and consultation history stay together.
    await tx.delete(lawyers).where(eq(lawyers.id, app.id));
    await tx
      .update(lawyers)
      .set({
        userId: app.userId,
        barCouncilId: app.barCouncilId,
        phoneWhatsapp: app.phoneWhatsapp,
        barAssociation: app.barAssociation,
        courtJurisdiction: app.courtJurisdiction,
        practiceAreas: app.practiceAreas,
        latitude: app.latitude,
        longitude: app.longitude,
        subDivision: app.subDivision ?? listing.subDivision,
        chamberAddress: app.chamberAddress ?? listing.chamberAddress,
        portfolioUrl: app.portfolioUrl ?? listing.portfolioUrl,
        consultationFeeInr: app.consultationFeeInr ?? listing.consultationFeeInr,
      })
      .where(eq(lawyers.id, listing.id));
    await tx.insert(platformAudit).values({ actor, subject: listing.id, event: "ADVOCATE_LISTING_LINKED" });
    return { id: listing.id };
  });
}
