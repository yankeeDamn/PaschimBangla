import Link from "next/link";

export const metadata = { title: "Privacy · গোপনীয়তা" };
export default function Privacy() {
  return (
    <main className="help-page form-stack">
      <Link href="/">BanglaTrack</Link>
      <h1>How BanglaTrack uses your information</h1>
      <p lang="bn">বাংলাট্র্যাকে আপনার তথ্যের ব্যবহার</p>
      <Link href="/privacy/requests">Manage privacy requests · তথ্য সংক্রান্ত অনুরোধ</Link>
      <section className="office-card">
        <h2>Trackers and document packs</h2>
        <p>Your account stores the references and notes you enter for follow-up. Buying a document pack saves a separate copy of your edited text in purchase history. Deleting a tracker does not delete a purchased copy. Include only the details needed for your draft.</p>
        <p lang="bn">ফলো-আপের জন্য আপনার দেওয়া রেফারেন্স ও নোট অ্যাকাউন্টে থাকে। ডকুমেন্ট প্যাক কিনলে সম্পাদিত লেখার আলাদা কপি ক্রয়ের ইতিহাসে থাকে। ট্র্যাকার মুছলেও কেনা কপি থেকে যায়। খসড়ায় শুধু প্রয়োজনীয় তথ্য দিন।</p>
      </section>
      <section className="office-card">
        <h2>Private advocate review and chambers</h2>
        <p>When you submit a notice, the advocate you select can read that version and return comments. Check their registered email before sharing. Chamber Pro stores client details, intake answers, case notes and hearing dates under the advocate’s account. Opening a WhatsApp reminder shares the client’s phone number and a generic message with WhatsApp.</p>
        <p lang="bn">নোটিশ পাঠালে নির্বাচিত আইনজীবী সেই লেখাটি পড়ে মতামত দিতে পারেন। পাঠানোর আগে তাঁর নিবন্ধিত ইমেল যাচাই করুন। চেম্বারে মক্কেলের তথ্য, প্রশ্নের উত্তর, মামলার নোট ও শুনানির তারিখ থাকে। হোয়াটসঅ্যাপ রিমাইন্ডার খুললে মক্কেলের ফোন নম্বর ও একটি সাধারণ বার্তা হোয়াটসঅ্যাপে যায়।</p>
      </section>
      <section className="office-card">
        <h2>Sandbox payments and exports</h2>
        <p>Cashfree receives your checkout phone number, account and order identifiers, amount and currency. Use test details during the pilot. Administrators can see payment states, refunds and audit events. Saving a PDF or case log puts a copy on your device.</p>
        <p lang="bn">ক্যাশফ্রি চেকআউটের ফোন নম্বর, অ্যাকাউন্ট ও অর্ডারের শনাক্তকারী, টাকার পরিমাণ এবং মুদ্রার তথ্য পায়। পরীক্ষার সময় পরীক্ষামূলক তথ্য দিন। প্রশাসক পেমেন্টের অবস্থা, রিফান্ড ও অডিট রেকর্ড দেখতে পারেন। পিডিএফ বা কেস লগ সংরক্ষণ করলে আপনার ডিভাইসে একটি কপি থাকে।</p>
      </section>
    </main>
  );
}
