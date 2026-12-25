import { z } from "zod";
import { getPool } from "@/db";
import { assertChamberAccess } from "@/lib/chamber";
import { HttpError } from "@/lib/http";

const saveInput=z.strictObject({
 action:z.literal("save"),id:z.uuid().optional(),caseId:z.uuid().nullable().default(null),
 title:z.string().trim().min(1).max(180),instructions:z.string().max(5000),
 facts:z.string().max(30000),sourceMaterial:z.string().max(50000),
});
const buildInput=z.strictObject({action:z.literal("build"),id:z.uuid()});
const approveInput=z.strictObject({action:z.literal("approve"),id:z.uuid()});
const deleteInput=z.strictObject({action:z.literal("delete"),id:z.uuid()});
type Draft={id:string;case_id:string|null;title:string;instructions:string;facts:string;source_material:string;draft_text:string;status:string;created_at:string;updated_at:string;approved_at:string|null};

export async function listAssistantDrafts(owner:string):Promise<Draft[]>{
 await assertChamberAccess(owner);
 const result=await getPool().query<Draft>(
  "SELECT id,case_id,title,instructions,facts,source_material,draft_text,status,created_at::text,updated_at::text,approved_at::text FROM chamber_assistant_drafts WHERE owner=$1 ORDER BY updated_at DESC LIMIT 50",[owner]);
 return result.rows;
}
export async function changeAssistantDraft(owner:string,actor:string,raw:unknown){
 const value=z.union([saveInput,buildInput,approveInput,deleteInput]).parse(raw);
 await assertChamberAccess(owner);const client=await getPool().connect();
 try{
  await client.query("BEGIN");
  if(value.action==="save"){
   if(value.caseId){const linked=await client.query("SELECT id FROM chamber_cases WHERE id=$1 AND owner=$2 FOR SHARE",[value.caseId,owner]);if(!linked.rowCount)throw new HttpError(404,"Linked chamber case unavailable.");}
   if(value.id){
    const old=await client.query("SELECT status FROM chamber_assistant_drafts WHERE id=$1 AND owner=$2 FOR UPDATE",[value.id,owner]);
    if(!old.rowCount)throw new HttpError(404,"Draft unavailable.");
    if(old.rows[0].status==="ADVOCATE_APPROVED")throw new HttpError(409,"Approved drafts are locked. Create a new draft to make changes.");
    await client.query(`UPDATE chamber_assistant_drafts SET case_id=$3,title=$4,instructions=$5,facts=$6,source_material=$7,draft_text='',status='DRAFT',updated_at=now()
      WHERE id=$1 AND owner=$2`,[value.id,owner,value.caseId,value.title,value.instructions,value.facts,value.sourceMaterial]);
   }else{
    const inserted=await client.query(`INSERT INTO chamber_assistant_drafts(owner,case_id,title,instructions,facts,source_material)
      VALUES($1,$2,$3,$4,$5,$6) RETURNING id`,[owner,value.caseId,value.title,value.instructions,value.facts,value.sourceMaterial]);
    value.id=inserted.rows[0].id as string;
   }
   await client.query("INSERT INTO platform_audit(actor,subject,event) VALUES($1,$2,'CHAMBER_ASSISTANT_DRAFT_SAVED')",[actor,value.id]);
  }else{
   const found=await client.query("SELECT * FROM chamber_assistant_drafts WHERE id=$1 AND owner=$2 FOR UPDATE",[value.id,owner]);
   if(!found.rowCount)throw new HttpError(404,"Draft unavailable.");
   const d=found.rows[0] as Draft;
   if(value.action==="build"){
    if(d.status==="ADVOCATE_APPROVED")throw new HttpError(409,"Approved drafts are locked.");
    const missing:string[]=[];
    if(!d.facts.trim())missing.push("Add the material facts and relevant dates.");
    if(!d.source_material.trim())missing.push("Attach or quote the source material relied upon.");
    if(!d.instructions.trim())missing.push("Specify the intended document type and requested outcome.");
    const text=[
     "WORKING DRAFT — NOT LEGAL ADVICE OR A FILE-READY DOCUMENT",
     "This structured brief uses only the information entered by the advocate. No external AI model, legal database or source verification was used.",
     "",
     "ADVOCATE INSTRUCTIONS",d.instructions||"[Not supplied]","",
     "FACTS SUPPLIED",d.facts||"[No facts supplied]","",
     "SOURCE MATERIAL SUPPLIED",d.source_material||"[No source material supplied]","",
     "POINTS REQUIRING ADVOCATE VERIFICATION",
     ...(missing.length?missing:["Verify parties, dates, jurisdiction, limitation, procedural posture, evidence and requested relief before relying on this draft."]),
     "No statutes, case citations, quotations or legal propositions have been generated or verified."
    ].join("\n");
    await client.query("UPDATE chamber_assistant_drafts SET draft_text=$3,status='READY_FOR_ADVOCATE_REVIEW',updated_at=now() WHERE id=$1 AND owner=$2",[value.id,owner,text]);
    await client.query("INSERT INTO platform_audit(actor,subject,event) VALUES($1,$2,'CHAMBER_ASSISTANT_BRIEF_BUILT')",[actor,value.id]);
   }else if(value.action==="approve"){
    if(d.status!=="READY_FOR_ADVOCATE_REVIEW"||!d.draft_text)throw new HttpError(409,"Build and review the working draft before approving it.");
    await client.query("UPDATE chamber_assistant_drafts SET status='ADVOCATE_APPROVED',approved_at=now(),updated_at=now() WHERE id=$1 AND owner=$2",[value.id,owner]);
    await client.query("INSERT INTO platform_audit(actor,subject,event) VALUES($1,$2,'CHAMBER_ASSISTANT_DRAFT_APPROVED')",[actor,value.id]);
   }else{
    await client.query("DELETE FROM chamber_assistant_drafts WHERE id=$1 AND owner=$2",[value.id,owner]);
    await client.query("INSERT INTO platform_audit(actor,subject,event) VALUES($1,$2,'CHAMBER_ASSISTANT_DRAFT_DELETED')",[actor,value.id]);
   }
  }
  await client.query("COMMIT");return {saved:true};
 }catch(error){await client.query("ROLLBACK");throw error;}finally{client.release();}
}