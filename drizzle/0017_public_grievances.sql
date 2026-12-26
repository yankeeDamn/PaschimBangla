CREATE TABLE "public_grievances" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "reference" text NOT NULL UNIQUE,
  "user_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "category" text NOT NULL,
  "district" text NOT NULL,
  "locality" text NOT NULL DEFAULT '',
  "details" text NOT NULL,
  "contact_name" text NOT NULL DEFAULT '',
  "contact_value" text NOT NULL DEFAULT '',
  "official_handles" text NOT NULL DEFAULT '',
  "language" text NOT NULL DEFAULT 'en',
  "channels" text[] NOT NULL DEFAULT ARRAY[]::text[],
  "draft_x" text NOT NULL DEFAULT '',
  "draft_facebook" text NOT NULL DEFAULT '',
  "draft_instagram" text NOT NULL DEFAULT '',
  "status" text NOT NULL DEFAULT 'DRAFT',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "public_grievance_category_check" CHECK (length(trim("category")) BETWEEN 2 AND 80),
  CONSTRAINT "public_grievance_district_check" CHECK (length(trim("district")) BETWEEN 2 AND 100),
  CONSTRAINT "public_grievance_locality_check" CHECK (length("locality") <= 180),
  CONSTRAINT "public_grievance_details_check" CHECK (length(trim("details")) BETWEEN 20 AND 5000),
  CONSTRAINT "public_grievance_contact_name_check" CHECK (length("contact_name") <= 100),
  CONSTRAINT "public_grievance_contact_value_check" CHECK (length("contact_value") <= 80),
  CONSTRAINT "public_grievance_handles_check" CHECK (length("official_handles") <= 500),
  CONSTRAINT "public_grievance_language_check" CHECK ("language" IN ('en','bn')),
  CONSTRAINT "public_grievance_status_check" CHECK ("status" IN ('DRAFT','READY_TO_SHARE','PUBLISHED','WITHDRAWN')),
  CONSTRAINT "public_grievance_channels_check" CHECK ("channels" <@ ARRAY['x','facebook','instagram']::text[])
);
CREATE INDEX "public_grievances_user_created" ON "public_grievances" ("user_id","created_at" DESC);
CREATE INDEX "public_grievances_status_created" ON "public_grievances" ("status","created_at" DESC);
--> statement-breakpoint
