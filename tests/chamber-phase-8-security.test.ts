import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { getPool } from "../src/db";
import { changeAssignment, staffWorkspace, updateAssignedStaffTask } from "../src/lib/chamber-staff";

test(
  "Phase 8: Chamber staff access is owner-scoped, permission-gated, and revoked immediately",
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
    const pool = getPool();
    const tag = randomUUID();
    const ids = {
      ownerA: randomUUID(),
      ownerB: randomUUID(),
      staffRead: randomUUID(),
      staffNone: randomUUID(),
      clientA: randomUUID(),
      clientB: randomUUID(),
      taskA: randomUUID(),
      memberRead: randomUUID(),
      memberNone: randomUUID(),
    };
    const users = [
      [ids.ownerA, "owner-a"],
      [ids.ownerB, "owner-b"],
      [ids.staffRead, "staff-read"],
      [ids.staffNone, "staff-none"],
    ] as const;
    try {
      for (const [id, label] of users) {
        await pool.query(
          "INSERT INTO users (id,name,email,password_hash) VALUES ($1,$2,$3,$4)",
          [id, label, label + tag + "@example.invalid", "test-only"],
        );
      }
      for (const owner of [ids.ownerA, ids.ownerB]) {
        await pool.query(
          `INSERT INTO lawyers
            (user_id,full_name,bar_association,court_jurisdiction,district,practice_areas,latitude,longitude,status)
           VALUES ($1,$2,'Fixture','Fixture','Birbhum',ARRAY['Fixture'],24,87,'VERIFIED')`,
          [owner, "Advocate " + owner],
        );
        await pool.query(
          `INSERT INTO platform_purchases
            (id,owner,product,amount,state,starts,expires)
           VALUES ($1,$2,'CHAMBER_PRO',799,'PAID',now()-interval '1 minute',now()+interval '1 day')`,
          [randomUUID(), owner],
        );
      }
      await pool.query(
        "INSERT INTO chamber_clients (id,owner,name,phone,intake) VALUES ($1,$2,'Owner A client',NULL,'{}'::jsonb),($3,$4,'Owner B client',NULL,'{}'::jsonb)",
        [ids.clientA, ids.ownerA, ids.clientB, ids.ownerB],
      );
      await pool.query(
        `INSERT INTO chamber_members
          (id,owner,member_user_id,role,permissions,status)
         VALUES
          ($1,$2,$3,'MOHORI',ARRAY['clients:read','tasks:read','tasks:update'],'ACTIVE'),
          ($4,$2,$5,'READ_ONLY_ASSISTANT',ARRAY[]::text[],'ACTIVE')`,
        [ids.memberRead, ids.ownerA, ids.staffRead, ids.memberNone, ids.staffNone],
      );

      await pool.query(
        "INSERT INTO chamber_tasks (id,owner,created_by,title,description) VALUES ($1,$2,$2,'Prepare filing bundle','Fixture task')",
        [ids.taskA, ids.ownerA],
      );
      await pool.query(
        "INSERT INTO chamber_task_assignments (owner,task_id,member_user_id,assigned_by) VALUES ($1,$2,$3,$1)",
        [ids.ownerA, ids.taskA, ids.staffRead],
      );

      // A staff task update requires both tasks:update and this exact assignment.
      await updateAssignedStaffTask(ids.staffRead, { taskId: ids.taskA, status: "DONE" });
      const taskStatus = await pool.query("SELECT status FROM chamber_tasks WHERE id=$1 AND owner=$2", [ids.taskA, ids.ownerA]);
      assert.equal(taskStatus.rows[0].status, "DONE");
      await assert.rejects(
        updateAssignedStaffTask(ids.staffNone, { taskId: ids.taskA, status: "OPEN" }),
        (error: unknown) => {
          assert.equal((error as { status?: number }).status, 403);
          return true;
        },
      );

      // A valid assignment is visible to the staff member with clients:read.
      await changeAssignment(ids.ownerA, ids.ownerA, {
        kind: "client",
        recordId: ids.clientA,
        memberUserId: ids.staffRead,
      });
      const assigned = await staffWorkspace(ids.staffRead);
      assert.deepEqual(assigned.clients.map((client) => client.id), [ids.clientA]);
      assert.deepEqual(assigned.cases, []);
      assert.deepEqual(assigned.tasks.map((task) => task.id), [ids.taskA]);

      // A record owned by a different advocate cannot be assigned into this chamber.
      await assert.rejects(
        changeAssignment(ids.ownerA, ids.ownerA, {
          kind: "client",
          recordId: ids.clientB,
          memberUserId: ids.staffRead,
        }),
        (error: unknown) => {
          assert.equal((error as { status?: number }).status, 404);
          return true;
        },
      );

      // An assignment does not override a missing read permission.
      await changeAssignment(ids.ownerA, ids.ownerA, {
        kind: "client",
        recordId: ids.clientA,
        memberUserId: ids.staffNone,
      });
      const noPermission = await staffWorkspace(ids.staffNone);
      assert.deepEqual(noPermission.clients, []);
      assert.deepEqual(noPermission.cases, []);
      assert.deepEqual(noPermission.tasks, []);

      // Suspension is checked on each request, not cached in a staff session.
      await pool.query(
        "UPDATE chamber_members SET status='SUSPENDED',updated_at=now() WHERE id=$1",
        [ids.memberRead],
      );
      await assert.rejects(staffWorkspace(ids.staffRead), (error: unknown) => {
        assert.equal((error as { status?: number }).status, 403);
        return true;
      });

      // Revocation also blocks the next direct service/API access.
      await pool.query(
        "UPDATE chamber_members SET status='REVOKED',revoked_at=now(),updated_at=now() WHERE id=$1",
        [ids.memberNone],
      );
      await assert.rejects(staffWorkspace(ids.staffNone), (error: unknown) => {
        assert.equal((error as { status?: number }).status, 403);
        return true;
      });
    } finally {
      await pool.query(
        "DELETE FROM platform_audit WHERE actor = ANY($1::uuid[]) OR subject = ANY($2::text[])",
        [[ids.ownerA, ids.ownerB, ids.staffRead, ids.staffNone], [ids.clientA, ids.clientB]],
      );
      await pool.query("DELETE FROM chamber_members WHERE id = ANY($1::uuid[])", [
        [ids.memberRead, ids.memberNone],
      ]);
      await pool.query("DELETE FROM chamber_task_assignments WHERE task_id=$1", [ids.taskA]);
      await pool.query("DELETE FROM chamber_tasks WHERE id=$1", [ids.taskA]);
      await pool.query("DELETE FROM chamber_clients WHERE id = ANY($1::uuid[])", [
        [ids.clientA, ids.clientB],
      ]);
      await pool.query("DELETE FROM platform_purchases WHERE owner = ANY($1::uuid[])", [
        [ids.ownerA, ids.ownerB],
      ]);
      await pool.query("DELETE FROM lawyers WHERE user_id = ANY($1::uuid[])", [
        [ids.ownerA, ids.ownerB],
      ]);
      await pool.query("DELETE FROM users WHERE id = ANY($1::uuid[])", [
        [ids.ownerA, ids.ownerB, ids.staffRead, ids.staffNone],
      ]);
      await pool.end();
    }
  },
);
