import {requireApi} from "@/lib/access";
import {endpoint,json,readBody} from "@/lib/http";
import {listChamberNotifications,updateChamberNotification} from "@/lib/chamber-notifications";
export function GET(){return endpoint(async()=>{const user=await requireApi("CUSTOMER");return json({notifications:await listChamberNotifications(user.id)});});}
export function PATCH(req:Request){return endpoint(async()=>{const user=await requireApi("CUSTOMER");return json(await updateChamberNotification(user.id,await readBody(req)));});}