ALTER TABLE "chamber_cases"
  ADD CONSTRAINT "chamber_case_id_owner_unique" UNIQUE ("id", "owner");
--> statement-breakpoint
CREATE TABLE "chamber_tasks" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "owner" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "created_by" uuid NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "client_id" uuid,
  "case_id" uuid,
  "title" text NOT NULL,
  "description" text NOT NULL DEFAULT '',
  "due_date" date,
  "priority" text NOT NULL DEFAULT 'NORMAL',
  "status" text NOT NULL DEFAULT 'OPEN',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "chamber_task_client_owner_fk"
    FOREIGN KEY ("client_id", "owner")
    REFERENCES "chamber_clients"("id", "owner"),
  CONSTRAINT "chamber_task_case_owner_fk"
    FOREIGN KEY ("case_id", "owner")
    REFERENCES "chamber_cases"("id", "owner"),
  CONSTRAINT "chamber_task_priority_check"
    CHECK ("priority" IN ('LOW', 'NORMAL', 'HIGH', 'URGENT')),
  CONSTRAINT "chamber_task_status_check"
    CHECK ("status" IN ('OPEN', 'DONE')),
  CONSTRAINT "chamber_task_title_check"
    CHECK (length(trim("title")) BETWEEN 1 AND 140),
  CONSTRAINT "chamber_task_description_check"
    CHECK (length("description") <= 2000)
);
--> statement-breakpoint
CREATE INDEX "chamber_tasks_owner_status_due"
  ON "chamber_tasks" ("owner", "status", "due_date");
--> statement-breakpoint
CREATE INDEX "chamber_tasks_owner_created"
  ON "chamber_tasks" ("owner", "created_at" DESC);
