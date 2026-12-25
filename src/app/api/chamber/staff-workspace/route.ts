import { requireApi } from "@/lib/access";
import { endpoint,json } from "@/lib/http";
import { staffWorkspace } from "@/lib/chamber-staff";
export function GET(){return endpoint(async()=>{const u=await requireApi("CUSTOMER");return json(await staffWorkspace(u.id));});}
