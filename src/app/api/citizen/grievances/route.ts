import { randomBytes } from "node:crypto";
import { currentUser } from "@/lib/access";
import { getPool } from "@/db";
import { grievanceInput } from "@/lib/grievance-data";
import { endpoint, HttpError, json, readBody } from "@/lib/http";
import { throttle } from "@/lib/session";
export function POST(req:Request) {
 return endpoint(async()=>{
  const ip=req.headers.get("x-real-ip")??req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()??"unknown";
  await throttle("public-grievance:"+ip,8);
  const input=grievanceInput.parse(await readBody(req,24000));
  const user=await currentUser();
  if(user&&user.role!=="CUSTOMER") throw new HttpError(403,"Use a citizen account to save this grievance.");
  const reference="PB-"+randomBytes(5).toString("hex").toUpperCase();
  const result=await getPool().query(
   `INSERT INTO public_grievances (reference,user_id,category,district,locality,details,contact_name,contact_value,official_handles,language,channels,draft_x,draft_facebook,draft_instagram)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING reference,status,created_at`,
   [reference,user?.id??null,input.category,input.district,input.locality,input.details,input.name,input.contact,input.officialHandles,input.language,input.channels,input.drafts.x,input.drafts.facebook,input.drafts.instagram]);
  return json({...result.rows[0],notice:"Draft saved only. Nothing has been sent to a government office or social platform."},201);
 });
}
