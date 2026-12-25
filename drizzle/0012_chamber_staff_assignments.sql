ALTER TABLE "chamber_tasks"
  ADD CONSTRAINT "chamber_task_id_owner_unique" UNIQUE ("id", "owner");
--> statement-breakpoint
CREATE TABLE "chamber_client_assignments" (
  "owner" uuid NOT NULL,
  "client_id" uuid NOT NULL,
  "member_user_id" uuid NOT NULL,
  "assigned_by" uuid NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("owner", "client_id", "member_user_id"),
  FOREIGN KEY ("client_id", "owner") REFERENCES "chamber_clients"("id", "owner") ON DELETE CASCADE,
  FOREIGN KEY ("owner", "member_user_id") REFERENCES "chamber_members"("owner", "member_user_id") ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX "chamber_client_assignments_member" ON "chamber_client_assignments" ("owner", "member_user_id");
--> statement-breakpoint
CREATE TABLE "chamber_case_assignments" (
  "owner" uuid NOT NULL,
  "case_id" uuid NOT NULL,
  "member_user_id" uuid NOT NULL,
  "assigned_by" uuid NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("owner", "case_id", "member_user_id"),
  FOREIGN KEY ("case_id", "owner") REFERENCES "chamber_cases"("id", "owner") ON DELETE CASCADE,
  FOREIGN KEY ("owner", "member_user_id") REFERENCES "chamber_members"("owner", "member_user_id") ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX "chamber_case_assignments_member" ON "chamber_case_assignments" ("owner", "member_user_id");
--> statement-breakpoint
CREATE TABLE "chamber_task_assignments" (
  "owner" uuid NOT NULL,
  "task_id" uuid NOT NULL,
  "member_user_id" uuid NOT NULL,
  "assigned_by" uuid NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("owner", "task_id", "member_user_id"),
  FOREIGN KEY ("task_id", "owner") REFERENCES "chamber_tasks"("id", "owner") ON DELETE CASCADE,
  FOREIGN KEY ("owner", "member_user_id") REFERENCES "chamber_members"("owner", "member_user_id") ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX "chamber_task_assignments_member" ON "chamber_task_assignments" ("owner", "member_user_id");
