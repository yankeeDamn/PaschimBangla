import { getPool } from "@/db";
import { assertChamberAccess, csvCell } from "@/lib/chamber";

export async function chamberReport(owner:string){
 await assertChamberAccess(owner);const pool=getPool();
 const [clients,cases,tasks,documents,ledger,hearings,assistant]=await Promise.all([
  pool.query("SELECT COUNT(*)::int AS total FROM chamber_clients WHERE owner=$1",[owner]),
  pool.query("SELECT COUNT(*) FILTER(WHERE status='OPEN')::int AS open,COUNT(*) FILTER(WHERE status='CLOSED')::int AS closed,COUNT(*)::int AS total FROM chamber_cases WHERE owner=$1",[owner]),
  pool.query("SELECT COUNT(*) FILTER(WHERE status='OPEN')::int AS open,COUNT(*) FILTER(WHERE status='DONE')::int AS done,COUNT(*) FILTER(WHERE status='OPEN' AND due_date<CURRENT_DATE)::int AS overdue,COUNT(*)::int AS total FROM chamber_tasks WHERE owner=$1",[owner]),
  pool.query("SELECT COUNT(*) FILTER(WHERE status='DRAFT')::int AS draft,COUNT(*) FILTER(WHERE status='IN_REVIEW')::int AS in_review,COUNT(*) FILTER(WHERE status='APPROVED')::int AS approved,COUNT(*)::int AS total FROM chamber_documents WHERE owner=$1",[owner]),
  pool.query(`SELECT
    COALESCE(SUM(CASE WHEN entry_type='FEE' THEN CASE WHEN reversal_of IS NULL THEN amount_paise ELSE -amount_paise END ELSE 0 END),0)::text AS fees_paise,
    COALESCE(SUM(CASE WHEN entry_type='RECEIPT' THEN CASE WHEN reversal_of IS NULL THEN amount_paise ELSE -amount_paise END ELSE 0 END),0)::text AS receipts_paise,
    COALESCE(SUM(CASE WHEN entry_type='EXPENSE' THEN CASE WHEN reversal_of IS NULL THEN amount_paise ELSE -amount_paise END ELSE 0 END),0)::text AS expenses_paise
    FROM chamber_ledger_entries WHERE owner=$1`,[owner]),
  pool.query("SELECT id,title,hearing::text AS hearing FROM chamber_cases WHERE owner=$1 AND status='OPEN' AND hearing BETWEEN CURRENT_DATE AND CURRENT_DATE+30 ORDER BY hearing ASC LIMIT 50",[owner]),
  pool.query("SELECT COUNT(*) FILTER(WHERE status='DRAFT')::int AS draft,COUNT(*) FILTER(WHERE status='READY_FOR_ADVOCATE_REVIEW')::int AS review,COUNT(*) FILTER(WHERE status='ADVOCATE_APPROVED')::int AS approved FROM chamber_assistant_drafts WHERE owner=$1",[owner]),
 ]);
 const c=cases.rows[0],t=tasks.rows[0],d=documents.rows[0],l=ledger.rows[0];
 return {
  clients:clients.rows[0].total,cases:c,tasks:t,documents:d,ledger:{
   ...l,outstanding_paise:String(BigInt(l.fees_paise)-BigInt(l.receipts_paise)),
   net_cash_paise:String(BigInt(l.receipts_paise)-BigInt(l.expenses_paise)),
  },hearings:hearings.rows,assistant:assistant.rows[0],
 };
}

export async function chamberReportCsv(owner:string){
 const report=await chamberReport(owner);
 const rows=[
  ["Report","Chamber OS summary"],["Generated on",new Date().toISOString()],
  ["Clients",String(report.clients)],["Cases total",String(report.cases.total)],["Cases open",String(report.cases.open)],["Cases closed",String(report.cases.closed)],
  ["Tasks total",String(report.tasks.total)],["Tasks open",String(report.tasks.open)],["Tasks done",String(report.tasks.done)],["Tasks overdue",String(report.tasks.overdue)],
  ["Documents total",String(report.documents.total)],["Documents draft",String(report.documents.draft)],["Documents in review",String(report.documents.in_review)],["Documents approved",String(report.documents.approved)],
  ["Fees charged (paise)",report.ledger.fees_paise],["Receipts recorded (paise)",report.ledger.receipts_paise],["Outstanding (paise)",report.ledger.outstanding_paise],["Expenses (paise)",report.ledger.expenses_paise],["Net recorded cash (paise)",report.ledger.net_cash_paise],
  [],["Upcoming hearing","Date"],...report.hearings.map((h:{title:string;hearing:string})=>[h.title,h.hearing]),
 ];
 return rows.map(row=>row.map(value=>csvCell(String(value??""))).join(",")).join("\r\n");
}