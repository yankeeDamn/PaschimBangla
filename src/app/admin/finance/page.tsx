import Link from "next/link";
import { desc, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { platformAudit, purchases as p } from "@/db/schema";
import { requirePage } from "@/lib/access";
import { sandboxRefund } from "@/lib/sandbox-refunds";
async function refund(form: FormData) {
  "use server";
  const user = await requirePage("SUPER_ADMIN");
  await sandboxRefund(user.id, String(form.get("order")));
  revalidatePath("/admin/finance");
}
export default async function Finance() {
  await requirePage("SUPER_ADMIN");
  const [orders, totals, events] = await Promise.all([
    db()
      .select({
        id: p.id,
        product: p.product,
        state: p.state,
        amount: p.amount,
        starts: p.starts,
        expires: p.expires,
      })
      .from(p)
      .orderBy(desc(p.created))
      .limit(200),
    db()
      .select({
        product: p.product,
        state: p.state,
        total: sql<number>`sum(${p.amount})::float8`,
      })
      .from(p)
      .groupBy(p.product, p.state),
    db()
      .select()
      .from(platformAudit)
      .orderBy(desc(platformAudit.id))
      .limit(200),
  ]);
  return (
    <main className="help-page form-stack">
      <Link href="/admin">Control centre</Link>
      <h1>Sandbox payments and subscriptions</h1>
      <h2>All-time totals by payment state</h2>
      {!totals.length && <p>No orders yet.</p>}
      {totals.map((t) => (
        <p key={t.product + t.state}>
          {t.product} · {t.state} · ₹{t.total}
        </p>
      ))}
      <h2>Latest 200 orders</h2>
      {orders.map((o) => (
        <article className="office-card" key={o.id}>
          <h3>
            {o.product} · ₹{o.amount}
          </h3>
          <p>
            {o.id} · {o.state}
          </p>
          {o.expires && (
            <p>
              Subscription period {o.starts?.toISOString().slice(0, 10)} –{" "}
              {o.expires.toISOString().slice(0, 10)}
            </p>
          )}
          {["PAID", "REFUND_PENDING"].includes(o.state) && (
            <form action={refund}>
              <input type="hidden" name="order" value={o.id} />
              <button>
                {o.state === "PAID"
                  ? "Refund full sandbox payment"
                  : "Retry or check refund"}
              </button>
            </form>
          )}
        </article>
      ))}
      <h2>Latest 200 audit events</h2>
      {events.map((e) => (
        <p key={e.id}>
          {e.created.toISOString()} · {e.event} · {e.subject} ·{" "}
          {e.actor ?? "System"}
        </p>
      ))}
    </main>
  );
}
