import {requirePage} from "@/lib/access";
import {listChamberNotifications} from "@/lib/chamber-notifications";
import {HttpError} from "@/lib/http";
import {ChamberNotifications} from "@/components/chamber-notifications";
export const metadata={title:"Chamber Notifications · Chamber Pro"};
export default async function Page(){const user=await requirePage("CUSTOMER");try{return <ChamberNotifications initial={await listChamberNotifications(user.id)}/>;}catch(error){if(error instanceof HttpError&&error.status===403)return <main className="help-page"><h1>Notifications</h1><p>{error.message}</p><a href="/chamber">Return to Chamber OS</a></main>;throw error;}}