CREATE TABLE "chamber_notifications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "owner" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "source_type" text NOT NULL,
  "source_id" uuid NOT NULL,
  "scheduled_for" date NOT NULL,
  "title" text NOT NULL,
  "body" text NOT NULL DEFAULT '',
  "status" text NOT NULL DEFAULT 'OPEN',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "chamber_notification_source_check" CHECK ("source_type" IN ('TASK','HEARING')),
  CONSTRAINT "chamber_notification_status_check" CHECK ("status" IN ('OPEN','READ','DISMISSED','CANCELLED')),
  CONSTRAINT "chamber_notification_title_check" CHECK (length(trim("title")) BETWEEN 1 AND 180),
  CONSTRAINT "chamber_notification_owner_source_date_unique" UNIQUE ("owner","source_type","source_id","scheduled_for")
);
--> statement-breakpoint
CREATE INDEX "chamber_notifications_owner_status_date" ON "chamber_notifications" ("owner","status","scheduled_for" ASC);