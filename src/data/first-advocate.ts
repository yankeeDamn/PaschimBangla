import type { lawyers } from "../db/schema";
// Keep the listing and its bookings together when a reviewer links the advocate's account.
export const firstAdvocate = {
  id: "90383274-436b-40a3-a6d0-2afc82a09187",
  fullName: "Advocate Suraj Lala",
  district: "Birbhum",
  subDivision: "Rampurhat",
  barAssociation: "Rampurhat Bar Association",
  courtJurisdiction: "Rampurhat ACJM & ADJ Courts",
  practiceAreas: [
    "Criminal Law & Bail (BNSS / Sec 439)",
    "Matrimonial & 498A",
    "Civil Execution & Notices",
  ],
  latitude: 24.1759,
  longitude: 87.7811,
  portfolioUrl: "https://advocatesuraj.vercel.app/",
  status: "VERIFIED",
} satisfies typeof lawyers.$inferInsert;
