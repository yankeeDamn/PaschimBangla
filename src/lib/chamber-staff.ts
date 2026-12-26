import { z } from "zod";
import { getPool } from "@/db";
import { HttpError } from "@/lib/http";
import { assertChamberAccess } from "@/lib/chamber";

type Kind = "client" | "case" | "task";
const inputSchema = z.strictObject({ kind: z.enum(["client", "case", "task"]), recordId: z.uuid(), memberUserId: z.uuid() });

async function activeMembership(userId: string) {
  const result = await getPool().query(
    "SELECT m.owner, m.role, m.permissions, u.name AS owner_name FROM chamber_members m JOIN users u ON u.id=m.owner WHERE m.member_user_id=$1 AND m.status='ACTIVE' ORDER BY m.created_at DESC LIMIT 2",
    [userId],
  );
  if (!result.rowCount) throw new HttpError(403, "You do not have an active chamber membership.");
  if (result.rowCount > 1) throw new HttpError(409, "Your account belongs to more than one chamber. Ask the advocate to resolve this before continuing.");
  const member = result.rows[0];
  await assertChamberAccess(member.owner);
  return member as { owner: string; role: string; permissions: string[]; owner_name: string };
}

export async function staffWorkspace(userId: string) {
  const member = await activeMembership(userId);
  const permissions = new Set(member.permissions);
  const empty = { rows: [] as Record<string, unknown>[] };
  const [clients, cases, tasks] = await Promise.all([
    permissions.has("clients:read") ? getPool().query(
      "SELECT c.id,c.name,c.phone FROM chamber_client_assignments a JOIN chamber_clients c ON c.id=a.client_id AND c.owner=a.owner WHERE a.owner=$1 AND a.member_user_id=$2 ORDER BY c.name LIMIT 200",
      [member.owner,userId],
    ) : Promise.resolve(empty),
    permissions.has("cases:read") ? getPool().query(
      "SELECT c.id,c.client,c.title,c.status,c.hearing FROM chamber_case_assignments a JOIN chamber_cases c ON c.id=a.case_id AND c.owner=a.owner WHERE a.owner=$1 AND a.member_user_id=$2 ORDER BY c.hearing NULLS LAST,c.title LIMIT 200",
      [member.owner,userId],
    ) : Promise.resolve(empty),
    permissions.has("tasks:read") ? getPool().query(
      "SELECT t.id,t.title,t.description,t.due_date::text,t.priority,t.status,t.created_at::text FROM chamber_task_assignments a JOIN chamber_tasks t ON t.id=a.task_id AND t.owner=a.owner WHERE a.owner=$1 AND a.member_user_id=$2 ORDER BY CASE WHEN t.status='OPEN' THEN 0 ELSE 1 END,t.due_date NULLS LAST,t.created_at DESC LIMIT 200",
      [member.owner,userId],
    ) : Promise.resolve(empty),
  ]);
  return {
    chamber: member.owner_name,
    role: member.role,
    permissions: [...permissions],
    clients: clients.rows.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      phone: row.phone == null ? null : String(row.phone),
    })),
    cases: cases.rows.map((row) => ({
      id: String(row.id),
      title: String(row.title),
      status: String(row.status),
      hearing: row.hearing == null ? null : String(row.hearing),
    })),
    tasks: tasks.rows.map((row) => ({
      id: String(row.id),
      title: String(row.title),
      description: row.description == null ? "" : String(row.description),
      due_date: row.due_date == null ? null : String(row.due_date),
      priority: String(row.priority),
      status: String(row.status),
    })),
  };
}

export async function listAssignments(owner: string) {
  await assertChamberAccess(owner);
  const [members, clients, cases, tasks, assignments] = await Promise.all([
    getPool().query("SELECT m.member_user_id AS id,u.name,u.email,m.role,m.permissions,m.status FROM chamber_members m JOIN users u ON u.id=m.member_user_id WHERE m.owner=$1 ORDER BY u.name",[owner]),
    getPool().query("SELECT id,name FROM chamber_clients WHERE owner=$1 ORDER BY name LIMIT 500",[owner]),
    getPool().query("SELECT id,title FROM chamber_cases WHERE owner=$1 ORDER BY title LIMIT 500",[owner]),
    getPool().query("SELECT id,title FROM chamber_tasks WHERE owner=$1 ORDER BY created_at DESC LIMIT 500",[owner]),
    getPool().query("SELECT 'client' AS kind,client_id AS record_id,member_user_id FROM chamber_client_assignments WHERE owner=$1 UNION ALL SELECT 'case',case_id,member_user_id FROM chamber_case_assignments WHERE owner=$1 UNION ALL SELECT 'task',task_id,member_user_id FROM chamber_task_assignments WHERE owner=$1",[owner]),
  ]);
  return { members:members.rows,clients:clients.rows,cases:cases.rows,tasks:tasks.rows,assignments:assignments.rows };
}

export async function changeAssignment(owner: string, actor: string, raw: unknown, remove = false) {
  const value = inputSchema.parse(raw);
  await assertChamberAccess(owner);
  const tables: Record<Kind,{table:string;column:string;recordTable:string}> = {
    client:{table:"chamber_client_assignments",column:"client_id",recordTable:"chamber_clients"},
    case:{table:"chamber_case_assignments",column:"case_id",recordTable:"chamber_cases"},
    task:{table:"chamber_task_assignments",column:"task_id",recordTable:"chamber_tasks"},
  };
  const target=tables[value.kind];
  const pool=getPool();
  const client=await pool.connect();
  try {
    await client.query("BEGIN");
    const member=await client.query(
      "SELECT id FROM chamber_members WHERE owner=$1 AND member_user_id=$2 AND status='ACTIVE' FOR UPDATE",
      [owner,value.memberUserId],
    );
    if (!member.rowCount) throw new HttpError(404,"Active chamber member unavailable.");
    const record=await client.query(
      "SELECT id FROM "+target.recordTable+" WHERE id=$1 AND owner=$2 FOR UPDATE",
      [value.recordId,owner],
    );
    if (!record.rowCount) throw new HttpError(404,"Chamber record unavailable.");
    if (remove) {
      const deleted=await client.query(
        "DELETE FROM "+target.table+" WHERE owner=$1 AND "+target.column+"=$2 AND member_user_id=$3 RETURNING member_user_id",
        [owner,value.recordId,value.memberUserId],
      );
      if (!deleted.rowCount) throw new HttpError(404,"Assignment unavailable.");
    } else {
      await client.query(
        "INSERT INTO "+target.table+" (owner,"+target.column+",member_user_id,assigned_by) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING",
        [owner,value.recordId,value.memberUserId,actor],
      );
    }
    await client.query(
      "INSERT INTO platform_audit (actor,subject,event) VALUES ($1,$2,$3)",
      [actor,value.recordId,"CHAMBER_"+value.kind.toUpperCase()+"_"+(remove?"UNASSIGNED":"ASSIGNED")],
    );
    await client.query("COMMIT");
    return { saved:true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}


const staffTaskUpdateSchema = z.strictObject({
  taskId: z.uuid(),
  status: z.enum(["OPEN", "DONE"]),
});

/**
 * Staff task updates are deliberately narrow: the caller must have tasks:update,
 * an active membership and an explicit assignment to this exact task.
 * Membership, assignment and task rows are locked in one transaction so a
 * concurrent suspension/reassignment cannot race the write.
 */
export async function updateAssignedStaffTask(userId: string, raw: unknown) {
  const value = staffTaskUpdateSchema.parse(raw);
  const member = await activeMembership(userId);
  if (!member.permissions.includes("tasks:update")) {
    throw new HttpError(403, "Your chamber permissions do not allow task updates.");
  }

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const active = await client.query(
      "SELECT id FROM chamber_members WHERE owner=$1 AND member_user_id=$2 AND status='ACTIVE' FOR UPDATE",
      [member.owner, userId],
    );
    if (!active.rowCount) throw new HttpError(403, "Your chamber membership is no longer active.");

    const assigned = await client.query(
      `SELECT t.id FROM chamber_task_assignments a
         JOIN chamber_tasks t ON t.id=a.task_id AND t.owner=a.owner
        WHERE a.owner=$1 AND a.member_user_id=$2 AND a.task_id=$3
        FOR UPDATE OF a,t`,
      [member.owner, userId, value.taskId],
    );
    if (!assigned.rowCount) throw new HttpError(404, "This task is not assigned to your account.");

    await client.query(
      "UPDATE chamber_tasks SET status=$3, updated_at=now() WHERE id=$1 AND owner=$2",
      [value.taskId, member.owner, value.status],
    );
    await client.query(
      "INSERT INTO platform_audit (actor,subject,event) VALUES ($1,$2,$3)",
      [userId, value.taskId, value.status === "DONE" ? "CHAMBER_STAFF_TASK_COMPLETED" : "CHAMBER_STAFF_TASK_REOPENED"],
    );
    await client.query("COMMIT");
    return { saved: true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
