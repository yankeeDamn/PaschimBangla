import {requireApi} from "@/lib/access";
import {endpoint,json} from "@/lib/http";
import {chamberReport} from "@/lib/chamber-reports";
export function GET(){return endpoint(async()=>{const user=await requireApi("CUSTOMER");return json(await chamberReport(user.id));});}