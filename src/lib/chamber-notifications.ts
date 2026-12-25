import { z } from "zod";
import { getPool } from "@/db";
import { assertChamberAccess } from "@/lib/chamber";
import { HttpError } from "@/lib/http";

const updateInput=z.strictObject({id:z.uuid(),status:z.enum(["READ","DISMISSED"])});
export type ChamberNotification={id:string;source_type:"TASK"|"HEARING";source_id:string;scheduled_for:string;title:string;body:string;status:"OPEN"|"READ"|"DISMISSED"|"CANCELLED";created_at:string};

export async function listChamberNotifications(owner:string):Promise<ChamberNotification[]> {
 await assertChamberAccess(owner);
 const client=await getPool().connect();
 try {
  await client.query("BEGIN");
  await client.query(`UPDATE chamber_notifications n SET status='CANCELLED',updated_at=now()
    WHERE n.owner=$1 AND n.status IN ('OPEN','READ') AND (
      (n.source_type='TASK' AND NOT EXISTS(
        SELECT 1 FROM chamber_tasks t WHERE t.id=n.source_id AND t.owner=n.owner AND t.status='OPEN'
          AND t.due_date=n.scheduled_for AND t.due_date BETWEEN CURRENT_DATE AND CURRENT_DATE+7))
      OR (n.source_type='HEARING' AND NOT EXISTS(
        SELECT 1 FROM chamber_cases c WHERE c.id=n.source_id AND c.owner=n.owner AND c.status='OPEN'
          AND c.hearing=n.scheduled_for AND c.hearing BETWEEN CURRENT_DATE AND CURRENT_DATE+7))
    )`,[owner]);
  await client.query(`INSERT INTO chamber_notifications(owner,source_type,source_id,scheduled_for,title,body)
    SELECT t.owner,'TASK',t.id,t.due_date,'Task due: '||t.title,'Review this chamber task.'
      FROM chamber_tasks t WHERE t.owner=$1 AND t.status='OPEN' AND t.due_date BETWEEN CURRENT_DATE AND CURRENT_DATE+7
    ON CONFLICT(owner,source_type,source_id,scheduled_for) DO UPDATE
      SET status='OPEN',updated_at=now() WHERE chamber_notifications.status='CANCELLED'`,[owner]);
  await client.query(`INSERT INTO chamber_notifications(owner,source_type,source_id,scheduled_for,title,body)
    SELECT c.owner,'HEARING',c.id,c.hearing,'Hearing: '||c.title,'Review the hearing diary and prepare the case.'
      FROM chamber_cases c WHERE c.owner=$1 AND c.status='OPEN' AND c.hearing BETWEEN CURRENT_DATE AND CURRENT_DATE+7
    ON CONFLICT(owner,source_type,source_id,scheduled_for) DO UPDATE
      SET status='OPEN',updated_at=now() WHERE chamber_notifications.status='CANCELLED'`,[owner]);
  const result=await client.query<ChamberNotification>(
    `SELECT id,source_type,source_id,scheduled_for::text,title,body,status,created_at::text
       FROM chamber_notifications WHERE owner=$1 AND status<>'CANCELLED'
      ORDER BY scheduled_for ASC,created_at DESC LIMIT 200`,[owner]);
  await client.query("COMMIT");return result.rows;
 } catch(error){await client.query("ROLLBACK");throw error;} finally{client.release();}
}
export async function updateChamberNotification(owner:string,raw:unknown){
 const value=updateInput.parse(raw);await assertChamberAccess(owner);
 const result=await getPool().query(
  "UPDATE chamber_notifications SET status=$3,updated_at=now() WHERE id=$1 AND owner=$2 AND status IN ('OPEN','READ') RETURNING id",
  [value.id,owner,value.status]);
 if(!result.rowCount)throw new HttpError(404,"Notification unavailable.");
 return {saved:true};
}