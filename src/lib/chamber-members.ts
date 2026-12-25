import { createHash, randomBytes } from "node:crypto";
import { getPool } from "@/db";
import { HttpError } from "@/lib/http";
import { chamber } from "@/lib/chamber";
import { z } from "zod";

export const chamberPermissions = [
  "clients:read", "clients:create", "clients:update",
  "cases:read", "cases:create", "cases:update",
  "tasks:read", "tasks:create", "tasks:update",
  "documents:prepare", "documents:approve",
  "ledger:read", "ledger:manage", "members:manage",
] as const;
export type ChamberPermission = (typeof chamberPermissions)[number];
const roleSchema = z.enum(["CHAMBER_MANAGER", "MOHORI", "READ_ONLY_ASSISTANT"]);
const inviteSchema = z.strictObject({
  email: z.email().max(254).transform((v) => v.trim().toLowerCase()),
  role: roleSchema,
  permissions: z.array(z.enum(chamberPermissions)).max(chamberPermissions.length).default([]),
});
const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

async function requireOwner(owner: string) {
  // Reuses the existing verified-advocate and active Chamber Pro checks.
  await chamber(owner);
}
async function audit(client: { query: (...args: any[]) => Promise<any> }, actor: string, subject: string, event: string) {
  await client.query(
    "INSERT INTO platform_audit (actor, subject, event) VALUES ($1, $2, $3)",
    [actor, subject, event],
  );
}

export async function listChamberMembers(owner: string) {
  await requireOwner(owner);
  const [members, invitations] = await Promise.all([
    getPool().query(
      `SELECT m.id, m.member_user_id, u.name, u.email, m.role, m.permissions, m.status,
              m.created_at, m.updated_at, m.revoked_at
         FROM chamber_members m JOIN users u ON u.id = m.member_user_id
        WHERE m.owner = $1 ORDER BY m.created_at DESC LIMIT 200`,
      [owner],
    ),
    getPool().query(
      `SELECT id, email, role, permissions, expires_at, accepted_at, revoked_at, created_at
         FROM chamber_invitations WHERE owner = $1
        ORDER BY created_at DESC LIMIT 200`,
      [owner],
    ),
  ]);
  return { members: members.rows, invitations: invitations.rows };
}

export async function createChamberInvitation(owner: string, input: unknown) {
  const value = inviteSchema.parse(input);
  await requireOwner(owner);
  const token = randomBytes(32).toString("hex");
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const account = await client.query(
      "SELECT id FROM users WHERE email = $1 AND id <> $2 LIMIT 1",
      [value.email, owner],
    );
    // Invitees must already have a normal citizen/customer account. No role escalation.
    if (!account.rowCount) throw new HttpError(404, "Ask the staff member to create a normal account before inviting them.");
    const duplicate = await client.query(
      `SELECT id FROM chamber_members WHERE owner = $1 AND member_user_id = $2
         AND status <> 'REVOKED' LIMIT 1`,
      [owner, account.rows[0].id],
    );
    if (duplicate.rowCount) throw new HttpError(409, "This user is already a chamber member.");
    const pending = await client.query(
      `SELECT id FROM chamber_invitations WHERE owner = $1 AND email = $2
         AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > now() LIMIT 1`,
      [owner, value.email],
    );
    if (pending.rowCount) throw new HttpError(409, "A pending invitation already exists for this email.");
    const inserted = await client.query(
      `INSERT INTO chamber_invitations
         (owner, invited_by, email, token_hash, role, permissions, expires_at)
       VALUES ($1, $1, $2, $3, $4, $5, now() + interval '7 days')
       RETURNING id, email, role, permissions, expires_at`,
      [owner, value.email, tokenHash(token), value.role, value.permissions],
    );
    await audit(client, owner, inserted.rows[0].id, "CHAMBER_MEMBER_INVITED");
    await client.query("COMMIT");
    // Token is returned once so the owner can securely share the invitation link manually.
    return { invitation: inserted.rows[0], token };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function acceptChamberInvitation(userId: string, input: unknown) {
  const parsed = z.strictObject({ token: z.string().regex(/^[0-9a-f]{64}$/) }).parse(input);
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const found = await client.query(
      `SELECT i.*, u.email AS account_email
         FROM chamber_invitations i CROSS JOIN users u
        WHERE i.token_hash = $1 AND u.id = $2
        FOR UPDATE OF i`,
      [tokenHash(parsed.token), userId],
    );
    const invitation = found.rows[0];
    if (!invitation || invitation.email !== invitation.account_email)
      throw new HttpError(404, "Invitation not found for this signed-in account.");
    if (invitation.accepted_at || invitation.revoked_at || new Date(invitation.expires_at) <= new Date())
      throw new HttpError(410, "This invitation has expired or is no longer available.");
    await requireOwner(invitation.owner);
    const existing = await client.query(
      "SELECT id FROM chamber_members WHERE owner = $1 AND member_user_id = $2",
      [invitation.owner, userId],
    );
    if (existing.rowCount) throw new HttpError(409, "A chamber membership already exists for this account.");
    const member = await client.query(
      `INSERT INTO chamber_members (owner, member_user_id, role, permissions, status)
       VALUES ($1, $2, $3, $4, 'ACTIVE') RETURNING id, role, permissions, status`,
      [invitation.owner, userId, invitation.role, invitation.permissions],
    );
    await client.query(
      "UPDATE chamber_invitations SET accepted_at = now() WHERE id = $1",
      [invitation.id],
    );
    await audit(client, userId, member.rows[0].id, "CHAMBER_INVITATION_ACCEPTED");
    await client.query("COMMIT");
    return { membership: member.rows[0] };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function updateChamberMember(owner: string, input: unknown) {
  const value = z.strictObject({
    id: z.uuid(),
    status: z.enum(["ACTIVE", "SUSPENDED", "REVOKED"]).optional(),
    role: roleSchema.optional(),
    permissions: z.array(z.enum(chamberPermissions)).max(chamberPermissions.length).optional(),
  }).refine((v) => v.status !== undefined || v.role !== undefined || v.permissions !== undefined).parse(input);
  await requireOwner(owner);
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const updated = await client.query(
      `UPDATE chamber_members SET
         status = COALESCE($3, status),
         role = COALESCE($4, role),
         permissions = COALESCE($5, permissions),
         revoked_at = CASE WHEN $3 = 'REVOKED' THEN now() WHEN $3 = 'ACTIVE' THEN NULL ELSE revoked_at END,
         updated_at = now()
       WHERE id = $1 AND owner = $2
       RETURNING id, member_user_id, role, permissions, status`,
      [value.id, owner, value.status ?? null, value.role ?? null, value.permissions ?? null],
    );
    if (!updated.rowCount) throw new HttpError(404, "Chamber member unavailable.");
    await audit(client, owner, value.id, "CHAMBER_MEMBER_ACCESS_UPDATED");
    await client.query("COMMIT");
    return { member: updated.rows[0] };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function revokeChamberInvitation(owner: string, input: unknown) {
  const value = z.strictObject({ id: z.uuid() }).parse(input);
  await requireOwner(owner);
  const result = await getPool().query(
    `UPDATE chamber_invitations SET revoked_at = now()
      WHERE id = $1 AND owner = $2 AND accepted_at IS NULL AND revoked_at IS NULL
      RETURNING id`,
    [value.id, owner],
  );
  if (!result.rowCount) throw new HttpError(404, "Pending invitation unavailable.");
  await getPool().query(
    "INSERT INTO platform_audit (actor, subject, event) VALUES ($1, $2, 'CHAMBER_INVITATION_REVOKED')",
    [owner, value.id],
  );
  return { revoked: true };
}
