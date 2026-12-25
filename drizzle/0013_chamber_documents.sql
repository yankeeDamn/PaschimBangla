CREATE TABLE "chamber_documents" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "owner" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "case_id" uuid,
  "title" text NOT NULL,
  "document_type" text NOT NULL DEFAULT 'GENERAL',
  "status" text NOT NULL DEFAULT 'DRAFT',
  "current_version" integer NOT NULL DEFAULT 1,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "chamber_document_case_owner_fk"
    FOREIGN KEY ("case_id","owner") REFERENCES "chamber_cases"("id","owner") ON DELETE RESTRICT,
  CONSTRAINT "chamber_document_title_check" CHECK (length(trim("title")) BETWEEN 1 AND 180),
  CONSTRAINT "chamber_document_type_check" CHECK ("document_type" IN ('GENERAL','LEGAL_NOTICE','RTI','APPLICATION','AFFIDAVIT','REPLY','OTHER')),
  CONSTRAINT "chamber_document_status_check" CHECK ("status" IN ('DRAFT','IN_REVIEW','APPROVED','RETURNED','ARCHIVED')),
  CONSTRAINT "chamber_document_version_check" CHECK ("current_version" >= 1),
  CONSTRAINT "chamber_document_id_owner_unique" UNIQUE ("id","owner")
);
--> statement-breakpoint
CREATE TABLE "chamber_document_versions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "document_id" uuid NOT NULL,
  "owner" uuid NOT NULL,
  "version" integer NOT NULL,
  "content" text NOT NULL,
  "created_by" uuid NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "chamber_document_version_owner_fk"
    FOREIGN KEY ("document_id","owner") REFERENCES "chamber_documents"("id","owner") ON DELETE CASCADE,
  CONSTRAINT "chamber_document_version_unique" UNIQUE ("document_id","version"),
  CONSTRAINT "chamber_document_content_check" CHECK (length("content") <= 100000)
);
--> statement-breakpoint
CREATE INDEX "chamber_documents_owner_updated" ON "chamber_documents" ("owner","updated_at" DESC);
--> statement-breakpoint
CREATE INDEX "chamber_document_versions_owner_document" ON "chamber_document_versions" ("owner","document_id","version" DESC);