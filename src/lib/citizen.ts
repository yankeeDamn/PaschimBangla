export type Lang = "en" | "bn";
export type SavedCase = {
  id: string;
  issue: number;
  title: string;
  reference: string;
  followUp: string;
  status: number;
};
export function complaintLetter(
  lang: Lang,
  d: { subject: string; place: string; district: string; details: string; name: string },
) {
  return lang === "bn"
    ? `মাননীয় ভারপ্রাপ্ত আধিকারিক,\n\nবিষয়: ${d.subject}\nস্থান: ${d.place}, ${d.district}\n\n${d.details}\n\nঅনুগ্রহ করে ব্যবস্থা নিন এবং প্রাপ্তিস্বীকার নম্বর দিন।\n\nবিনীত,\n${d.name}`
    : `To the officer in charge,\n\nSubject: ${d.subject}\nPlace: ${d.place}, ${d.district}\n\n${d.details}\n\nPlease take action and give me an acknowledgement number.\n\nYours faithfully,\n${d.name}`;
}
/** Keeps only well-formed cases from browser storage, which may be stale or edited. */
export function readCases(value: unknown, issueCount: number): SavedCase[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (c): c is SavedCase =>
      !!c &&
      typeof c.id === "string" &&
      typeof c.title === "string" &&
      typeof c.reference === "string" &&
      typeof c.followUp === "string" &&
      Number.isInteger(c.issue) && c.issue >= 0 && c.issue < issueCount &&
      Number.isInteger(c.status) && c.status >= 0 && c.status <= 3,
  );
}
