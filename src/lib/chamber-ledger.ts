import { z } from "zod";
import { getPool } from "@/db";
import { assertChamberAccess } from "@/lib/chamber";
import { HttpError } from "@/lib/http";

const createInput = z.strictObject({
  action: z.literal("post"), entryType: z.enum(["FEE","RECEIPT","EXPENSE"]),
  amountPaise: z.number().int().min(1).max(100000000000), entryDate: z.iso.date(),
  description: z.string().trim().min(1).max(500), reference: z.string().trim().max(120).default(""),
  clientId: z.uuid().nullable().default(null), caseId: z.uuid().nullable().default(null),
});
const reverseInput = z.strictObject({ action: z.literal("reverse"), entryId: z.uuid() });
export type ChamberLedgerEntry = { id:string; client_id:string|null; case_id:string|null; entry_type:"FEE"|"RECEIPT"|"EXPENSE"; amount_paise:string; entry_date:string; description:string; reference:string; reversal_of:string|null; reversed:boolean; created_at:string };

export async function chamberLedger(owner:string) {
  await assertChamberAccess(owner);
  const pool=getPool();
  const [entries, totals] = await Promise.all([
    pool.query<ChamberLedgerEntry>(
      `SELECT e.id,e.client_id,e.case_id,e.entry_type,e.amount_paise::text,e.entry_date::text,e.description,e.reference,e.reversal_of,(r.id IS NOT NULL) AS reversed,e.created_at::text
         FROM chamber_ledger_entries e LEFT JOIN chamber_ledger_entries r ON r.reversal_of=e.id AND r.owner=e.owner
        WHERE e.owner=$1 ORDER BY e.entry_date DESC,e.created_at DESC LIMIT 500`,[owner]),
    pool.query(
      `SELECT
        COALESCE(SUM(CASE WHEN e.entry_type='FEE' THEN CASE WHEN e.reversal_of IS NULL THEN e.amount_paise ELSE -e.amount_paise END ELSE 0 END),0)::text AS fees_paise,
        COALESCE(SUM(CASE WHEN e.entry_type='RECEIPT' THEN CASE WHEN e.reversal_of IS NULL THEN e.amount_paise ELSE -e.amount_paise END ELSE 0 END),0)::text AS receipts_paise,
        COALESCE(SUM(CASE WHEN e.entry_type='EXPENSE' THEN CASE WHEN e.reversal_of IS NULL THEN e.amount_paise ELSE -e.amount_paise END ELSE 0 END),0)::text AS expenses_paise
       FROM chamber_ledger_entries e WHERE e.owner=$1`,[owner]),
  ]);
  const t=totals.rows[0] as {fees_paise:string;receipts_paise:string;expenses_paise:string};
  return {entries:entries.rows,totals:{...t,outstanding_paise:String(BigInt(t.fees_paise)-BigInt(t.receipts_paise)),net_cash_paise:String(BigInt(t.receipts_paise)-BigInt(t.expenses_paise))}};
}
export async function postChamberLedgerEntry(owner:string,actor:string,raw:unknown) {
  const reverse=reverseInput.safeParse(raw); const value=reverse.success ? reverse.data : createInput.parse(raw);
  await assertChamberAccess(owner); const client=await getPool().connect();
  try {
    await client.query("BEGIN");
    if(value.action==="post") {
      if(value.clientId) { const row=await client.query("SELECT id FROM chamber_clients WHERE id=$1 AND owner=$2 FOR SHARE",[value.clientId,owner]); if(!row.rowCount) throw new HttpError(404,"Client unavailable."); }
      if(value.caseId) { const row=await client.query("SELECT id,client FROM chamber_cases WHERE id=$1 AND owner=$2 FOR SHARE",[value.caseId,owner]); if(!row.rowCount) throw new HttpError(404,"Case unavailable."); if(value.clientId && row.rows[0].client!==value.clientId) throw new HttpError(422,"The case does not belong to the selected client."); }
      const row=await client.query(`INSERT INTO chamber_ledger_entries(owner,client_id,case_id,entry_type,amount_paise,entry_date,description,reference,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,[owner,value.clientId,value.caseId,value.entryType,value.amountPaise,value.entryDate,value.description,value.reference,actor]);
      await client.query("INSERT INTO platform_audit(actor,subject,event) VALUES($1,$2,$3)",[actor,row.rows[0].id,"CHAMBER_LEDGER_"+value.entryType+"_POSTED"]);
    } else {
      const original=await client.query("SELECT * FROM chamber_ledger_entries WHERE id=$1 AND owner=$2 AND reversal_of IS NULL FOR UPDATE",[value.entryId,owner]);
      if(!original.rowCount) throw new HttpError(404,"Original ledger entry unavailable.");
      const prior=await client.query("SELECT id FROM chamber_ledger_entries WHERE reversal_of=$1 AND owner=$2",[value.entryId,owner]);
      if(prior.rowCount) throw new HttpError(409,"This entry has already been reversed.");
      const e=original.rows[0];
      const reversed=await client.query(`INSERT INTO chamber_ledger_entries(owner,client_id,case_id,entry_type,amount_paise,entry_date,description,reference,reversal_of,created_by) VALUES($1,$2,$3,$4,$5,CURRENT_DATE,$6,$7,$8,$9) RETURNING id`,[owner,e.client_id,e.case_id,e.entry_type,e.amount_paise,"Reversal: "+e.description,e.reference,value.entryId,actor]);
      await client.query("INSERT INTO platform_audit(actor,subject,event) VALUES($1,$2,'CHAMBER_LEDGER_ENTRY_REVERSED')",[actor,reversed.rows[0].id]);
    }
    await client.query("COMMIT"); return {saved:true};
  } catch(error) { await client.query("ROLLBACK"); if((error as {code?:string})?.code==="23505") throw new HttpError(409,"This entry has already been reversed."); throw error; }
  finally { client.release(); }
}