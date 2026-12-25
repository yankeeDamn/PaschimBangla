import {requireApi} from "@/lib/access";
import {endpoint,json,readBody} from "@/lib/http";
import {changeAssistantDraft,listAssistantDrafts} from "@/lib/chamber-assistant";
export function GET(){return endpoint(async()=>{const user=await requireApi("CUSTOMER");return json({drafts:await listAssistantDrafts(user.id)});});}
export function POST(req:Request){return endpoint(async()=>{const user=await requireApi("CUSTOMER");return json(await changeAssistantDraft(user.id,user.id,await readBody(req)));});}