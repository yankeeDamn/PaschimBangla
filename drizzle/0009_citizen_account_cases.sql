CREATE TABLE "citizen_cases" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "client_id" text NOT NULL,
  "issue" integer NOT NULL,
  "title" text NOT NULL,
  "reference" text NOT NULL DEFAULT '',
  "follow_up" text NOT NULL DEFAULT '',
  "status" integer NOT NULL DEFAULT 0,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "citizen_case_issue" CHECK ("issue" BETWEEN 0 AND 100),
  CONSTRAINT "citizen_case_status" CHECK ("status" BETWEEN 0 AND 3),
  CONSTRAINT "citizen_case_client_id" CHECK (length("client_id") BETWEEN 1 AND 80),
  CONSTRAINT "citizen_case_title" CHECK (length("title") BETWEEN 1 AND 300),
  CONSTRAINT "citizen_case_reference" CHECK (length("reference") <= 120),
  CONSTRAINT "citizen_case_follow_up" CHECK ("follow_up" = '' OR "follow_up" ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}),
  CONSTRAINT "citizen_case_owner_client" UNIQUE ("user_id", "client_id")
);
--> statement-breakpoint
CREATE INDEX "citizen_case_owner_updated" ON "citizen_cases" ("user_id", "updated_at");
),
  CONSTRAINT "citizen_case_owner_client" UNIQUE ("user_id", "client_id")
);
--> statement-breakpoint
CREATE INDEX "citizen_case_owner_updated" ON "citizen_cases" ("user_id", "updated_at");
