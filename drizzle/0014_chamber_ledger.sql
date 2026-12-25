CREATE TABLE "chamber_ledger_entries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "owner" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "client_id" uuid,
  "case_id" uuid,
  "entry_type" text NOT NULL,
  "amount_paise" bigint NOT NULL,
  "entry_date" date NOT NULL DEFAULT CURRENT_DATE,
  "description" text NOT NULL,
  "reference" text NOT NULL DEFAULT '',
  "reversal_of" uuid,
  "created_by" uuid NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "chamber_ledger_client_owner_fk" FOREIGN KEY ("client_id","owner") REFERENCES "chamber_clients"("id","owner") ON DELETE RESTRICT,
  CONSTRAINT "chamber_ledger_case_owner_fk" FOREIGN KEY ("case_id","owner") REFERENCES "chamber_cases"("id","owner") ON DELETE RESTRICT,
  CONSTRAINT "chamber_ledger_type_check" CHECK ("entry_type" IN ('FEE','RECEIPT','EXPENSE')),
  CONSTRAINT "chamber_ledger_amount_check" CHECK ("amount_paise" BETWEEN 1 AND 100000000000),
  CONSTRAINT "chamber_ledger_description_check" CHECK (length(trim("description")) BETWEEN 1 AND 500),
  CONSTRAINT "chamber_ledger_reference_check" CHECK (length("reference") <= 120),
  CONSTRAINT "chamber_ledger_reversal_not_self" CHECK ("reversal_of" IS NULL OR "reversal_of" <> "id"),
  CONSTRAINT "chamber_ledger_reversal_unique" UNIQUE ("reversal_of")
);
--> statement-breakpoint
ALTER TABLE "chamber_ledger_entries" ADD CONSTRAINT "chamber_ledger_id_owner_unique" UNIQUE ("id","owner");
--> statement-breakpoint
ALTER TABLE "chamber_ledger_entries" ADD CONSTRAINT "chamber_ledger_reversal_owner_fk" FOREIGN KEY ("reversal_of","owner") REFERENCES "chamber_ledger_entries"("id","owner") ON DELETE RESTRICT;
--> statement-breakpoint
CREATE INDEX "chamber_ledger_owner_date" ON "chamber_ledger_entries" ("owner","entry_date" DESC,"created_at" DESC);
--> statement-breakpoint
CREATE INDEX "chamber_ledger_owner_client" ON "chamber_ledger_entries" ("owner","client_id","entry_date" DESC);