import { requirePage } from "@/lib/access";
import { chamberLedger } from "@/lib/chamber-ledger";
import { HttpError } from "@/lib/http";
import { ChamberAccounts } from "@/components/chamber-accounts";
export const metadata={title:"Fees & Accounts · Chamber Pro"};
export default async function Page(){const user=await requirePage("CUSTOMER");try{return <ChamberAccounts initial={await chamberLedger(user.id)}/>;}catch(error){if(error instanceof HttpError&&error.status===403)return <main className="help-page"><h1>Fees & Accounts</h1><p>{error.message}</p><a href="/chamber">Return to Chamber OS</a></main>;throw error;}}