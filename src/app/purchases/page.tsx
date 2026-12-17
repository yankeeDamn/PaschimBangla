import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { purchases } from "@/db/schema";
import { requirePage } from "@/lib/access";
import { PurchaseActions } from "@/components/purchase-actions";
export default async function Page() {
  const user = await requirePage("CUSTOMER");
  const rows = await db()
    .select({
      id: purchases.id,
      product: purchases.product,
      state: purchases.state,
      amount: purchases.amount,
      expires: purchases.expires,
    })
    .from(purchases)
    .where(eq(purchases.owner, user.id))
    .orderBy(desc(purchases.created));
  return (
    <main className="help-page form-stack">
      <Link href="/dashboard">District atlas</Link>
      <h1>Purchase history</h1>
      <Link href="/notices">Private legal notice review</Link>
      {!rows.length && <p>No sandbox purchases yet.</p>}
      {rows.map((r) => (
        <article className="office-card" key={r.id}>
          <h2>{r.product === "DOCUMENT_PACK" ? "Citizen document pack" : "Chamber Pro"}</h2>
          <p>
            ₹{r.amount} · {r.state}
          </p>
          {r.expires && (
            <p>
              Access through {r.expires.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}
            </p>
          )}
          {r.state === "PENDING" && <PurchaseActions id={r.id} paid={false} />}
          {r.state === "PAID" && r.product === "DOCUMENT_PACK" && (
            <Link href={"/checkout/" + r.id}>Open saved document</Link>
          )}
        </article>
      ))}
    </main>
  );
}
