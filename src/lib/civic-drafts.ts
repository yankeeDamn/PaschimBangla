export type DraftLanguage = "EN" | "BN" | "BILINGUAL";
export type DraftInput = { authority: string; subject: string; records: string; applicant: string; address: string; date: string };
export function rtiDraft(input: DraftInput, language: DraftLanguage): string {
  const v = (key: keyof DraftInput) => input[key].trim() || "________________";
  const en = ["To: State Public Information Officer, " + v("authority"), "Date: " + v("date"), "Subject: RTI application — " + v("subject"), "Under section 6(1) of the Right to Information Act, 2005, please provide the following existing records or information:", v("records"), "Please inform me of any applicable fee and the procedure for receiving the records.", "Applicant: " + v("applicant"), "Postal address: " + v("address"), "Signature: __________________"].join("\n\n");
  const bn = ["প্রাপক: রাজ্য জন তথ্য আধিকারিক, " + v("authority"), "তারিখ: " + v("date"), "বিষয়: তথ্যের অধিকার আইনে আবেদন — " + v("subject"), "তথ্যের অধিকার আইন, ২০০৫-এর ধারা ৬(১) অনুযায়ী নিম্নলিখিত বিদ্যমান নথি বা তথ্য প্রদান করার অনুরোধ করছি:", v("records"), "প্রযোজ্য ফি এবং নথি পাওয়ার পদ্ধতি জানাবেন।", "আবেদনকারী: " + v("applicant"), "ডাকের ঠিকানা: " + v("address"), "স্বাক্ষর: __________________"].join("\n\n");
  return language === "EN" ? en : language === "BN" ? bn : en + "\n\n----------------\n\n" + bn;
}
