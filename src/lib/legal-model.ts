export const lawyerStatuses = ["PENDING", "VERIFIED", "SUSPENDED"] as const;
export const consultationStatuses = ["REQUESTED", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;
export type ConsultationStatus = (typeof consultationStatuses)[number];
export const consultationSlots = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
] as const;
export const caseCategories = [
  "Criminal law & bail",
  "Matrimonial & family",
  "Civil matters & notices",
  "Property & land",
  "Consumer matters",
  "Other legal matter",
] as const;
export function futureSlot(date: string, slot: string, now = Date.now()) {
  return Date.parse(date + "T" + slot + ":00+05:30") > now;
}
export function sameAdvocateName(left: string, right: string) {
  const normalize = (s: string) =>
    s
      .normalize("NFKC")
      .toLowerCase()
      .trim()
      .replace(/^(?:advocate|adv)\.?\s+/, "")
      .replace(/\s+/g, " ");
  return normalize(left) === normalize(right);
}
