import { requirePage } from "@/lib/access";
import { AcceptChamberInvitation } from "@/components/accept-chamber-invitation";
export default async function Page(){await requirePage("CUSTOMER");return <AcceptChamberInvitation/>;}
