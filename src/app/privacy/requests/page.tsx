import Link from "next/link";
import { and, eq, inArray, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { platformAudit as a } from "@/db/schema";
import { requirePage } from "@/lib/access";
const kinds = ["PRIVACY_ACCESS_REQUEST","PRIVACY_CORRECTION_REQUEST","PRIVACY_ERASURE_REQUEST","PRIVACY_WITHDRAWAL_REQUEST"] as const;
async function submit(form: FormData) {
  "use server";
  const user = await requirePage("CUSTOMER");
  const event = kinds.find(k => k === form.get("kind"));
  if (!event || form.get("confirm") !== "on") return;
  await db().insert(a).values({actor:user.id,subject:user.id,event});
  revalidatePath("/privacy/requests");
}
export default async function PrivacyRequests() {
  const user = await requirePage("CUSTOMER");
  const rows = await db().select().from(a).where(and(eq(a.actor,user.id),eq(a.subject,user.id),inArray(a.event,[...kinds]))).orderBy(desc(a.id)).limit(100);
  return <main className="help-page form-stack">
    <Link href="/privacy">Privacy notice · গোপনীয়তা</Link>
    <h1>Privacy requests · তথ্য সংক্রান্ত অনুরোধ</h1>
    <p>Request access, correction, erasure or withdrawal of consent. Requests require human review; submitting does not erase records or immediately revoke access. Legal retention obligations may apply.</p>
    <p lang="bn">তথ্য দেখা, সংশোধন, মুছে ফেলা বা সম্মতি প্রত্যাহারের অনুরোধ করুন। অনুরোধ পর্যালোচনা করা হবে; জমা দিলেই তথ্য মুছে যাবে না বা প্রবেশাধিকার বন্ধ হবে না। আইনগত সংরক্ষণের বাধ্যবাধকতা থাকতে পারে।</p>
    <form action={submit} className="form-stack">
      <label>Request type<select name="kind" required><option value="PRIVACY_ACCESS_REQUEST">Access · তথ্য দেখা</option><option value="PRIVACY_CORRECTION_REQUEST">Correction · সংশোধন</option><option value="PRIVACY_ERASURE_REQUEST">Erasure · মুছে ফেলা</option><option value="PRIVACY_WITHDRAWAL_REQUEST">Withdraw consent · সম্মতি প্রত্যাহার</option></select></label>
      <label><input type="checkbox" name="confirm" required/> I request review of my own account data.</label>
      <button>Submit request</button>
    </form>
    <h2>My latest requests</h2>
    {rows.map(r=><p key={r.id}>#{r.id} · {r.event} · {r.created.toISOString().slice(0,10)} · Submitted</p>)}
  </main>;
}
