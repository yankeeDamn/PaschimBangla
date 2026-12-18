import { HttpError } from "@/lib/http";
import { z } from "zod";
import { notFound } from "next/navigation";
import { requirePage } from "@/lib/access";
import { ownedPurchase } from "@/lib/billing";
import { PurchaseActions } from "@/components/purchase-actions";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePage("CUSTOMER");
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const row = await ownedPurchase(user.id, id.data).catch(error => {
    if (error instanceof HttpError && error.status === 404) notFound();
    throw error;
  });
  if (row.state !== "PAID" || row.product !== "DOCUMENT_PACK") notFound();
  return (
    <main className="help-page form-stack">
      <a className="print:hidden" href="/purchases">
        Purchase history
      </a>
      <PurchaseActions id={row.id} paid />
      <article style={{ whiteSpace: "pre-wrap" }}>{row.draft}</article>
    </main>
  );
}
