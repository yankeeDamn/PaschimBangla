import Link from "next/link";
import { and, eq, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { lawyers, noticeReviews as n } from "@/db/schema";
import { requirePage } from "@/lib/access";
import { submitNotice, decideNotice } from "@/lib/notice-review";
async function send(form: FormData) {
  "use server";
  const u = await requirePage("CUSTOMER");
  try {
    await submitNotice(u.id, {
      email: form.get("email"),
      draft: form.get("draft"),
      consent: form.get("consent"),
      consentVersion: form.get("consentVersion"),
    });
  } catch {
    redirect("/notices?issue=submission");
  }
  revalidatePath("/notices");
}
async function decide(form: FormData) {
  "use server";
  const u = await requirePage("CUSTOMER");
  try {
    await decideNotice(u.id, {
      id: form.get("id"),
      state: form.get("decision"),
      feedback: form.get("feedback"),
    });
  } catch {
    redirect("/notices?issue=review");
  }
  revalidatePath("/notices");
}
export default async function Notices({
  searchParams,
}: {
  searchParams: Promise<{ issue?: string }>;
}) {
  const user = await requirePage("CUSTOMER");
  const owned = await db()
    .select({
      id: n.id,
      state: n.state,
      feedback: n.feedback,
      created: n.created,
      name: lawyers.fullName,
    })
    .from(n)
    .innerJoin(lawyers, eq(lawyers.id, n.advocate))
    .where(eq(n.owner, user.id))
    .orderBy(desc(n.created));
  const assigned = await db()
    .select({ id: n.id, draft: n.draft })
    .from(n)
    .innerJoin(lawyers, eq(lawyers.id, n.advocate))
    .where(
      and(
        eq(lawyers.userId, user.id),
        eq(lawyers.status, "VERIFIED"),
        eq(n.state, "SUBMITTED"),
      ),
    )
    .orderBy(n.created);
  return (
    <main className="help-page form-stack">
      <Link href="/dashboard">District atlas</Link>
      <h1>Private legal notice review</h1>
      <p>
        Ask your own verified advocate to review the exact text before exporting
        a personalized legal notice. Only the selected advocate receives your
        draft.
      </p>
      {(await searchParams).issue && (
        <p role="alert">
          The request could not be saved. Check the advocate’s registered email
          and draft, or refresh the review queue.
        </p>
      )}
      <section className="office-card form-stack">
        <h2>Editable notice starter templates · নোটিশের নমুনা</h2>
        <p>Copy a starter into the draft field and replace every placeholder. These are not legal advice; your advocate must review the exact text.</p>
        <details><summary>English — request for resolution</summary><pre style={{whiteSpace:"pre-wrap"}}>{"To: [Recipient]\nDate: [Date]\nSubject: [Matter]\nFacts: [Accurate facts and references]\nRequested resolution: [Request]\nFrom: [Name and address]"}</pre></details>
        <details><summary lang="bn">বাংলা — বিষয় নিষ্পত্তির অনুরোধ</summary><pre lang="bn" style={{whiteSpace:"pre-wrap"}}>{"প্রাপক: [নাম ও ঠিকানা]\nতারিখ: [তারিখ]\nবিষয়: [বিষয়]\nঘটনার বিবরণ: [সঠিক তথ্য ও রেফারেন্স]\nপ্রার্থিত সমাধান: [অনুরোধ]\nপ্রেরক: [নাম ও ঠিকানা]"}</pre></details>
      </section>
      <form action={send} className="form-stack">
        <input type="hidden" name="consentVersion" value="notice-v1" />
        <label>
          Advocate’s registered email
          <input name="email" type="email" required />
        </label>
        <label>
          Notice draft
          <textarea name="draft" maxLength={30000} required />
        </label>
        <label>
          <input type="checkbox" name="consent" required /> I agree to share
          this exact draft with the verified advocate identified by the email above for private review. <span lang="bn">ব্যক্তিগত পর্যালোচনার জন্য নির্বাচিত আইনজীবীর সঙ্গে এই খসড়া ভাগ করতে সম্মত আছি।</span> <Link href="/privacy">Privacy notice · গোপনীয়তা</Link>
        </label>
        <button>Submit for review</button>
      </form>
      <h2>My submissions</h2>
      {!owned.length && <p>No drafts submitted yet.</p>}
      {owned.map((v) => (
        <article className="office-card" key={v.id}>
          <h3>
            {v.name} · {v.state}
          </h3>
          <p>{v.created.toISOString().slice(0, 10)}</p>
          <p>{v.feedback}</p>
          {v.state === "APPROVED" && (
            <Link href={"/notices/" + v.id}>Open approved notice</Link>
          )}
        </article>
      ))}
      {assigned.length > 0 && <h2>Assigned to you for review</h2>}
      {assigned.map((v) => (
        <form action={decide} key={v.id} className="office-card form-stack">
          <p style={{ whiteSpace: "pre-wrap" }}>{v.draft}</p>
          <input type="hidden" name="id" value={v.id} />
          <label>
            Review comments
            <textarea name="feedback" maxLength={2000} />
          </label>
          <button name="decision" value="RETURNED">
            Return for changes
          </button>
          <button name="decision" value="APPROVED">
            Approve this exact text
          </button>
        </form>
      ))}
    </main>
  );
}
