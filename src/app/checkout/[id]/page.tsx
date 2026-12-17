import { notFound } from "next/navigation";
import { requirePage } from "@/lib/access";
import { ownedPurchase } from "@/lib/billing";
import { PurchaseActions } from "@/components/purchase-actions";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePage("CUSTOMER");
  const row = await ownedPurchase(user.id, (await params).id);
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
