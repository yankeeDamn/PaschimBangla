import { z } from "zod";
import { getPool } from "@/db";
import { HttpError } from "@/lib/http";
import { chamber } from "@/lib/chamber";

const taskInput = z.strictObject({
  title: z.string().trim().min(1).max(140),
  description: z.string().trim().max(2000).default(""),
  dueDate: z.iso.date().nullable().default(null),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
  clientId: z.uuid().nullable().default(null),
  caseId: z.uuid().nullable().default(null),
});
const updateInput = z.strictObject({ id: z.uuid(), status: z.enum(["OPEN", "DONE"]) });

export type ChamberTask = {
  [key: string]: unknown;
  id: string;
  title: string;
  description: string;
  due_date: string | null;
  priority: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  status: "OPEN" | "DONE";
  client_id: string | null;
  case_id: string | null;
  client_name: string | null;
  case_title: string | null;
  created_at: string;
};

async function requireChamber(owner: string) {
  // Reuse existing advocate verification and active Chamber Pro entitlement checks.
  await chamber(owner);
}

export async function listChamberTasks(owner: string): Promise<ChamberTask[]> {
  await requireChamber(owner);
  const result = await getPool().query<ChamberTask>(
    `SELECT t.id, t.title, t.description, t.due_date::text, t.priority, t.status,
            t.client_id, t.case_id, cl.name AS client_name, c.title AS case_title,
            t.created_at::text
       FROM chamber_tasks t
       LEFT JOIN chamber_clients cl ON cl.id = t.client_id AND cl.owner = t.owner
       LEFT JOIN chamber_cases c ON c.id = t.case_id AND c.owner = t.owner
      WHERE t.owner = $1
      ORDER BY CASE WHEN t.status = 'OPEN' THEN 0 ELSE 1 END,
               t.due_date ASC NULLS LAST, t.created_at DESC
      LIMIT 100`,
    [owner],
  );
  return result.rows;
}

export async function createChamberTask(owner: string, input: unknown) {
  const value = taskInput.parse(input);
  await requireChamber(owner);

  let clientId = value.clientId;
  if (clientId) {
    const client = await getPool().query(
      "SELECT id FROM chamber_clients WHERE id = $1 AND owner = $2",
      [clientId, owner],
    );
    if (!client.rowCount) throw new HttpError(404, "Client unavailable.");
  }
  if (value.caseId) {
    const matter = await getPool().query<{ [key: string]: unknown; client: string }>(
      "SELECT client FROM chamber_cases WHERE id = $1 AND owner = $2",
      [value.caseId, owner],
    );
    if (!matter.rowCount) throw new HttpError(404, "Case unavailable.");
    if (clientId && matter.rows[0].client !== clientId)
      throw new HttpError(422, "The selected case does not belong to this client.");
    clientId = matter.rows[0].client;
  }

  const result = await getPool().query<{ [key: string]: unknown; id: string }>(
    `WITH created AS (
       INSERT INTO chamber_tasks
         (owner, created_by, client_id, case_id, title, description, due_date, priority)
       VALUES ($1, $1, $2, $3, $4, $5, $6, $7)
       RETURNING id
     ), audited AS (
       INSERT INTO platform_audit (actor, subject, event)
       SELECT $1, id::text, 'CHAMBER_TASK_CREATED' FROM created
     )
     SELECT id FROM created`,
    [owner, clientId, value.caseId, value.title, value.description, value.dueDate, value.priority],
  );
  return { id: result.rows[0].id };
}

export async function updateChamberTask(owner: string, input: unknown) {
  const value = updateInput.parse(input);
  await requireChamber(owner);
  const result = await getPool().query<{ id: string }>(
    `UPDATE chamber_tasks SET status = $3, updated_at = now()
      WHERE id = $1 AND owner = $2 RETURNING id`,
    [value.id, owner, value.status],
  );
  if (!result.rowCount) throw new HttpError(404, "Task unavailable.");
  await getPool().query(
    "INSERT INTO platform_audit (actor, subject, event) VALUES ($1, $2, $3)",
    [owner, value.id, value.status === "DONE" ? "CHAMBER_TASK_COMPLETED" : "CHAMBER_TASK_REOPENED"],
  );
  return { saved: true };
}
