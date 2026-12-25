import { z } from "zod";
import { getPool } from "@/db";
import { assertChamberAccess } from "@/lib/chamber";
import { HttpError } from "@/lib/http";

const input = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("save"),
    id: z.uuid().optional(),
    title: z.string().trim().min(1).max(180),
    documentType: z.enum(["GENERAL","LEGAL_NOTICE","RTI","APPLICATION","AFFIDAVIT","REPLY","OTHER"]),
    caseId: z.uuid().nullable().optional(),
    content: z.string().max(100000),
  }),
  z.strictObject({ action: z.literal("submit"), id: z.uuid() }),
  z.strictObject({ action: z.literal("approve"), id: z.uuid() }),
  z.strictObject({ action: z.literal("return"), id: z.uuid(), note: z.string().trim().max(1000).default("") }),
  z.strictObject({ action: z.literal("archive"), id: z.uuid() }),
]);

export type ChamberDocument = {
  id: string; title: string; document_type: string; status: string;
  current_version: number; case_id: string | null; updated_at: string;
  content: string; version_created_at: string;
  versions: { version: number; content: string; created_at: string }[];
};

export async function listChamberDocuments(owner: string): Promise<ChamberDocument[]> {
  await assertChamberAccess(owner);
  const result = await getPool().query<ChamberDocument>(
    `SELECT d.id,d.title,d.document_type,d.status,d.current_version,d.case_id,
            d.updated_at::text,v.content,v.created_at::text AS version_created_at
       ,vh.versions
       FROM chamber_documents d
       JOIN chamber_document_versions v
         ON v.document_id=d.id AND v.owner=d.owner AND v.version=d.current_version
       LEFT JOIN LATERAL (
         SELECT json_agg(json_build_object('version',recent.version,'content',recent.content,'created_at',recent.created_at)
                         ORDER BY recent.version DESC) AS versions
           FROM (SELECT version,content,created_at FROM chamber_document_versions
                  WHERE document_id=d.id AND owner=d.owner ORDER BY version DESC LIMIT 10) recent
       ) vh ON true
      WHERE d.owner=$1 AND d.status <> 'ARCHIVED'
      ORDER BY d.updated_at DESC LIMIT 100`, [owner]);
  return result.rows;
}

export async function changeChamberDocument(owner: string, actor: string, raw: unknown) {
  const value = input.parse(raw);
  await assertChamberAccess(owner);
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    if (value.action === "save") {
      if (value.caseId) {
        const linked = await client.query(
          "SELECT id FROM chamber_cases WHERE id=$1 AND owner=$2 FOR SHARE",
          [value.caseId, owner]);
        if (!linked.rowCount) throw new HttpError(404, "The linked chamber case is unavailable.");
      }
      if (value.id) {
        const old = await client.query(
          "SELECT id,status,current_version FROM chamber_documents WHERE id=$1 AND owner=$2 FOR UPDATE",
          [value.id, owner]);
        if (!old.rowCount) throw new HttpError(404, "Document unavailable.");
        if (old.rows[0].status === "APPROVED" || old.rows[0].status === "ARCHIVED")
          throw new HttpError(409, "Approved or archived documents are locked. Create a new draft to make changes.");
        const version = Number(old.rows[0].current_version) + 1;
        await client.query(
          `INSERT INTO chamber_document_versions(document_id,owner,version,content,created_by)
           VALUES($1,$2,$3,$4,$5)`, [value.id,owner,version,value.content,actor]);
        await client.query(
          `UPDATE chamber_documents SET title=$3,document_type=$4,case_id=$5,
             current_version=$6,status='DRAFT',updated_at=now()
           WHERE id=$1 AND owner=$2`,
          [value.id,owner,value.title,value.documentType,value.caseId ?? null,version]);
        await client.query("INSERT INTO platform_audit(actor,subject,event) VALUES($1,$2,'CHAMBER_DOCUMENT_VERSION_SAVED')",[actor,value.id]);
      } else {
        const created = await client.query(
          `INSERT INTO chamber_documents(owner,case_id,title,document_type)
           VALUES($1,$2,$3,$4) RETURNING id`,
          [owner,value.caseId ?? null,value.title,value.documentType]);
        const id = created.rows[0].id as string;
        await client.query(
          `INSERT INTO chamber_document_versions(document_id,owner,version,content,created_by)
           VALUES($1,$2,1,$3,$4)`, [id,owner,value.content,actor]);
        await client.query("INSERT INTO platform_audit(actor,subject,event) VALUES($1,$2,'CHAMBER_DOCUMENT_CREATED')",[actor,id]);
      }
    } else {
      const found = await client.query(
        "SELECT id,status FROM chamber_documents WHERE id=$1 AND owner=$2 FOR UPDATE",
        [value.id,owner]);
      if (!found.rowCount) throw new HttpError(404, "Document unavailable.");
      const status = found.rows[0].status as string;
      if (value.action === "submit") {
        if (status !== "DRAFT" && status !== "RETURNED") throw new HttpError(409,"Only a draft or returned document can be submitted for review.");
        await client.query("UPDATE chamber_documents SET status='IN_REVIEW',updated_at=now() WHERE id=$1 AND owner=$2",[value.id,owner]);
      } else if (value.action === "approve") {
        if (status !== "IN_REVIEW") throw new HttpError(409,"Only a document in review can be approved.");
        await client.query("UPDATE chamber_documents SET status='APPROVED',updated_at=now() WHERE id=$1 AND owner=$2",[value.id,owner]);
      } else if (value.action === "return") {
        if (status !== "IN_REVIEW") throw new HttpError(409,"Only a document in review can be returned.");
        await client.query("UPDATE chamber_documents SET status='RETURNED',updated_at=now() WHERE id=$1 AND owner=$2",[value.id,owner]);
        // Review note is intentionally not copied into audit logs.
      } else {
        if (status === "IN_REVIEW") throw new HttpError(409,"Return the document before archiving it.");
        await client.query("UPDATE chamber_documents SET status='ARCHIVED',updated_at=now() WHERE id=$1 AND owner=$2",[value.id,owner]);
      }
      await client.query("INSERT INTO platform_audit(actor,subject,event) VALUES($1,$2,$3)",
        [actor,value.id,"CHAMBER_DOCUMENT_"+value.action.toUpperCase()]);
    }
    await client.query("COMMIT");
    return { saved:true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}