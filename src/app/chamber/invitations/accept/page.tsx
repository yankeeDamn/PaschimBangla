import { requirePage } from "@/lib/access";
import { AcceptChamberInvitation } from "@/components/accept-chamber-invitation";
export default async function Page({searchParams}:{searchParams:Promise<{token?:string}>}){
 await requirePage("CUSTOMER");
 const {token=""}=await searchParams;
 return <AcceptChamberInvitation token={token}/>;
}
