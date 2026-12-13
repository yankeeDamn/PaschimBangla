export const roles = ["SUPER_ADMIN", "CUSTOMER"] as const;
export type Role = (typeof roles)[number];
export const statuses = ["PENDING", "SUBMITTED", "FOLLOW_UP_DUE", "RESOLVED"] as const;
export type Status = (typeof statuses)[number];
export const divisions = ["Presidency", "Burdwan", "Medinipur", "Malda", "Jalpaiguri"] as const;
export const designations = [
  "Superintendent of Police (SP)",
  "Commissioner of Police (CP)",
] as const;
export const categories = [
  "General Diary (GD) / FIR",
  "Cyber Fraud (1930 / NCRP)",
  "Lost Mobile (CEIR)",
  "RTI Status Check",
  "Municipal / Civic Grievance",
] as const;
export const resources = [
  "state",
  "districts",
  "jurisdictions",
  "stations",
  "mlas",
  "guides",
] as const;
export type Resource = (typeof resources)[number];
export type Helpline = { label: string; number: string };
export type GuideStep = {
  step_no: number;
  title: string;
  description: string;
  official_link: string;
};
export type GuideSnapshot = {
  title: string;
  steps: GuideStep[];
  required_documents: string[];
  timeline: string;
};
export type CurrentUser = { id: string; name: string; role: Role };
export function indiaToday(at = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
}
export function isDue(item: { status: Status; next_followup_date: string | null }, today: string) {
  return (
    item.status !== "RESOLVED" &&
    (item.status === "FOLLOW_UP_DUE" ||
      Boolean(item.next_followup_date && item.next_followup_date <= today))
  );
}
export const statusLabel: Record<Status, string> = {
  PENDING: "Pending",
  SUBMITTED: "Submitted",
  FOLLOW_UP_DUE: "Follow-up due",
  RESOLVED: "Resolved",
};
