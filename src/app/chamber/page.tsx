import { requirePage } from "@/lib/access";
import { chamber } from "@/lib/chamber";
import { HttpError } from "@/lib/http";
import { ChamberDesk } from "@/components/chamber-desk";
export default async function Page() {
  const u = await requirePage("CUSTOMER");
  try {
    return <ChamberDesk data={await chamber(u.id)} />;
  } catch (e) {
    if (e instanceof HttpError && e.status === 403)
      return (
        <main className="help-page">
          <h1>Chamber Pro</h1>
          <p>{e.message}</p>
          <a href="/lawyers/dashboard">Advocate dashboard and subscription</a>
        </main>
      );
    throw e;
  }
}
