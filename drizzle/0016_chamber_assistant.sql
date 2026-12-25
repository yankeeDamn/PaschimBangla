CREATE TABLE "chamber_assistant_drafts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "owner" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "case_id" uuid,
  "title" text NOT NULL,
  "instructions" text NOT NULL DEFAULT '',
  "facts" text NOT NULL DEFAULT '',
  "source_material" text NOT NULL DEFAULT '',
  "draft_text" text NOT NULL DEFAULT '',
  "status" text NOT NULL DEFAULT 'DRAFT',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "approved_at" timestamptz,
  CONSTRAINT "chamber_assistant_case_owner_fk" FOREIGN KEY ("case_id","owner")
    REFERENCES "chamber_cases"("id","owner") ON DELETE RESTRICT,
  CONSTRAINT "chamber_assistant_title_check" CHECK (length(trim("title")) BETWEEN 1 AND 180),
  CONSTRAINT "chamber_assistant_instructions_check" CHECK (length("instructions") <= 5000),
  CONSTRAINT "chamber_assistant_facts_check" CHECK (length("facts") <= 30000),
  CONSTRAINT "chamber_assistant_sources_check" CHECK (length("source_material") <= 50000),
  CONSTRAINT "chamber_assistant_draft_check" CHECK (length("draft_text") <= 100000),
  CONSTRAINT "chamber_assistant_status_check" CHECK ("status" IN ('DRAFT','READY_FOR_ADVOCATE_REVIEW','ADVOCATE_APPROVED'))
);
--> statement-breakpoint
CREATE INDEX "chamber_assistant_owner_updated" ON "chamber_assistant_drafts" ("owner","updated_at" DESC);