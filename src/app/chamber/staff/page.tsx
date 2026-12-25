import { requirePage } from "@/lib/access";
import { staffWorkspace } from "@/lib/chamber-staff";
import { HttpError } from "@/lib/http";
import { StaffWorkspace } from "@/components/chamber-staff-workspace";

export default async function Page() {
  const user = await requirePage("CUSTOMER");
  try {
    return <StaffWorkspace data={await staffWorkspace(user.id)} />;
  } catch (error) {
    if (error instanceof HttpError && (error.status === 403 || error.status === 409)) {
      return <main className="help-page"><h1>Chamber staff workspace</h1><p>{error.message}</p><a href="/dashboard">Return to dashboard</a></main>;
    }
    throw error;
  }
}
