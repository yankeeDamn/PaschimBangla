import {requirePage} from "@/lib/access";
import {chamberReport} from "@/lib/chamber-reports";
import {HttpError} from "@/lib/http";
import {ChamberReports} from "@/components/chamber-reports";
export const metadata={title:"Reports & Analytics · Chamber Pro"};
export default async function Page(){const user=await requirePage("CUSTOMER");try{return <ChamberReports data={await chamberReport(user.id)}/>;}catch(error){if(error instanceof HttpError&&error.status===403)return <main className="help-page"><h1>Reports & Analytics</h1><p>{error.message}</p><a href="/chamber">Return to Chamber OS</a></main>;throw error;}}