export type DraftLanguage = "EN" | "BN" | "BILINGUAL";
export type DraftInput = { authority: string; subject: string; records: string; applicant: string; address: string; date: string };
export function rtiDraft(input: DraftInput, language: DraftLanguage): string {
  const v = (key: keyof DraftInput) => input[key].trim() || "________________";
  const en = ["To: State Public Information Officer, " + v("authority"), "Date: " + v("date"), "Subject: RTI application — " + v("subject"), "Under section 6(1) of the Right to Information Act, 2005, please provide the following existing records or information:", v("records"), "Please inform me of any applicable fee and the procedure for receiving the records.", "Applicant: " + v("applicant"), "Postal address: " + v("address"), "Signature: __________________"].join("\n\n");
  const bn = ["প্রাপক: রাজ্য জন তথ্য আধিকারিক, " + v("authority"), "তারিখ: " + v("date"), "বিষয়: তথ্যের অধিকার আইনে আবেদন — " + v("subject"), "তথ্যের অধিকার আইন, ২০০৫-এর ধারা ৬(১) অনুযায়ী নিম্নলিখিত বিদ্যমান নথি বা তথ্য প্রদান করার অনুরোধ করছি:", v("records"), "প্রযোজ্য ফি এবং নথি পাওয়ার পদ্ধতি জানাবেন।", "আবেদনকারী: " + v("applicant"), "ডাকের ঠিকানা: " + v("address"), "স্বাক্ষর: __________________"].join("\n\n");
  return (language === "EN" ? en : language === "BN" ? bn : en + "\n\n----------------\n\n" + bn) + "\n\n" + (language === "EN" ? "Draft only — not legal advice or an official filing." : language === "BN" ? "শুধু খসড়া — আইনি পরামর্শ বা সরকারি দাখিল নয়।" : "Draft only — not legal advice or an official filing.\nশুধু খসড়া — আইনি পরামর্শ বা সরকারি দাখিল নয়।");
}

export function escalationDraft(input: DraftInput, language: DraftLanguage): string {
  const v = (key: keyof DraftInput) => input[key].trim() || "________________";
  const en = ["To: " + v("authority"), "Date: " + v("date"), "Subject: Request for follow-up — " + v("subject"), "I request a review of the following matter and information about its current status:", v("records"), "Please acknowledge this representation and advise me of the appropriate next steps.", "Applicant: " + v("applicant"), "Postal address: " + v("address"), "Signature: __________________"].join("\n\n");
  const bn = ["প্রাপক: " + v("authority"), "তারিখ: " + v("date"), "বিষয়: পরবর্তী পদক্ষেপের অনুরোধ — " + v("subject"), "নিম্নলিখিত বিষয়টি পর্যালোচনা করে বর্তমান অবস্থা জানানোর অনুরোধ করছি:", v("records"), "অনুগ্রহ করে এই আবেদনের প্রাপ্তি স্বীকার করুন এবং পরবর্তী পদক্ষেপ সম্পর্কে জানান।", "আবেদনকারী: " + v("applicant"), "ডাকের ঠিকানা: " + v("address"), "স্বাক্ষর: __________________"].join("\n\n");
  return (language === "EN" ? en : language === "BN" ? bn : en + "\n\n----------------\n\n" + bn) + "\n\n" + (language === "EN" ? "Draft only — not legal advice or an official filing." : language === "BN" ? "শুধু খসড়া — আইনি পরামর্শ বা সরকারি দাখিল নয়।" : "Draft only — not legal advice or an official filing.\nশুধু খসড়া — আইনি পরামর্শ বা সরকারি দাখিল নয়।");
}
