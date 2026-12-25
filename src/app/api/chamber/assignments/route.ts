import { requireApi } from "@/lib/access";
import { endpoint,json,readBody } from "@/lib/http";
import { changeAssignment,listAssignments } from "@/lib/chamber-staff";
export function GET(){return endpoint(async()=>{const u=await requireApi("CUSTOMER");return json(await listAssignments(u.id));});}
export function POST(req:Request){return endpoint(async()=>{const u=await requireApi("CUSTOMER");return json(await changeAssignment(u.id,u.id,await readBody(req)),201);});}
export function DELETE(req:Request){return endpoint(async()=>{const u=await requireApi("CUSTOMER");return json(await changeAssignment(u.id,u.id,await readBody(req),true));});}
