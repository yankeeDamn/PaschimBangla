import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { noticeReviews as n } from "@/db/schema";
import { requirePage } from "@/lib/access";
import { PurchaseActions } from "@/components/purchase-actions";
export default async function Notice({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePage("CUSTOMER"),
    { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [notice] = await db()
    .select({ draft: n.draft })
    .from(n)
    .where(and(eq(n.id, id), eq(n.owner, user.id), eq(n.state, "APPROVED")));
  if (!notice) notFound();
  return (
    <main className="help-page">
      <PurchaseActions id={id} paid />
      <p>Platform-generated document view is not legal advice. Advocate review is separate. <span lang="bn">প্ল্যাটফর্মের নথি প্রদর্শন আইনি পরামর্শ নয়। আইনজীবীর পর্যালোচনা পৃথক।</span></p>
      <article style={{ whiteSpace: "pre-wrap" }}>{notice.draft}</article>
    </main>
  );
}
