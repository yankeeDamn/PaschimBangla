import { requirePage } from "@/lib/access";
import { ChamberTeamManager } from "@/components/chamber-team-manager";
export default async function Page(){await requirePage("CUSTOMER");return <ChamberTeamManager/>;}
