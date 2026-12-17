import Link from "next/link";
import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { desc, inArray } from "drizzle-orm";
import { requirePage } from "@/lib/access";
import { db } from "@/db";
import { platformAudit } from "@/db/schema";
import { governmentOffices } from "@/data/birbhum-government";
import {
  birbhumPoliceStations,
  policeDirectorySource,
} from "@/data/birbhum-police";
const records = [
  ...governmentOffices.map((o) => ({
    title: o.role + " · " + o.area,
    detail: o.name || "Officer name requires verification",
    source: o.source,
    record: o,
  })),
  ...birbhumPoliceStations.map((s) => ({
    title: s.name,
    detail: [s.phone, s.email].filter(Boolean).join(" · "),
    source: policeDirectorySource,
    record: s,
  })),
].map((r) => ({
  ...r,
  key:
    "directory/" + createHash("sha256").update(JSON.stringify(r)).digest("hex"),
}));
const events = ["DIRECTORY_SOURCE_VERIFIED", "DIRECTORY_NEEDS_REVISION"];
async function review(form: FormData) {
  "use server";
  const user = await requirePage("SUPER_ADMIN");
  const key = String(form.get("key")),
    event = String(form.get("decision"));
  if (!records.some((r) => r.key === key) || !events.includes(event))
    throw Error("Refresh the source queue before reviewing.");
  await db()
    .insert(platformAudit)
    .values({ actor: user.id, subject: key, event });
  revalidatePath("/admin/source-review");
}
export default async function SourceReview() {
  await requirePage("SUPER_ADMIN");
  const latest = await db()
    .selectDistinctOn([platformAudit.subject])
    .from(platformAudit)
    .where(inArray(platformAudit.event, events))
    .orderBy(platformAudit.subject, desc(platformAudit.id));
  return (
    <main className="help-page form-stack">
      <Link href="/admin">Back to control centre</Link>
      <h1>Directory source review</h1>
      <p>
        Open the official source and compare the office and contact details.
        Each decision applies to the displayed record version.
      </p>
      {records.map((r) => {
        const last = latest.find((e) => e.subject === r.key);
        return (
          <article key={r.key} className="office-card">
            <h2>{r.title}</h2>
            <p>{r.detail}</p>
            <a href={r.source} target="_blank" rel="noreferrer">
              Review official source ↗
            </a>
            <p>
              {last
                ? (last.event === events[0] ? "Verified" : "Needs revision") +
                  " · " +
                  last.created.toISOString().slice(0, 10)
                : "Awaiting review"}
            </p>
            <form action={review}>
              <input type="hidden" name="key" value={r.key} />
              <button name="decision" value={events[0]}>
                Confirm official source
              </button>{" "}
              <button name="decision" value={events[1]}>
                Flag for revision
              </button>
            </form>
          </article>
        );
      })}
    </main>
  );
}
