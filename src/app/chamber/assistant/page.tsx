import {requirePage} from "@/lib/access";
import {listAssistantDrafts} from "@/lib/chamber-assistant";
import {HttpError} from "@/lib/http";
import {ChamberAssistant} from "@/components/chamber-assistant";
export const metadata={title:"AI Legal Assistant · Chamber Pro"};
export default async function Page(){const user=await requirePage("CUSTOMER");try{return <ChamberAssistant initial={await listAssistantDrafts(user.id)}/>;}catch(error){if(error instanceof HttpError&&error.status===403)return <main className="help-page"><h1>Legal Assistant</h1><p>{error.message}</p><a href="/chamber">Return to Chamber OS</a></main>;throw error;}}