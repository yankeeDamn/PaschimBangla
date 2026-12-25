import { requirePage } from "@/lib/access";
import { ChamberTeamManager } from "@/components/chamber-team-manager";
import { assertChamberAccess } from "@/lib/chamber";
import { HttpError } from "@/lib/http";

export default async function Page() {
  const user = await requirePage("CUSTOMER");
  try {
    await assertChamberAccess(user.id);
    return <ChamberTeamManager />;
  } catch (error) {
    if (error instanceof HttpError && error.status === 403) {
      return <main className="help-page"><h1>Chamber team</h1><p>Only the verified chamber owner with an active Chamber Pro subscription can manage staff and assignments.</p><a href="/dashboard">Return to dashboard</a></main>;
    }
    throw error;
  }
}
