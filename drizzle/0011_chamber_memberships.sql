CREATE TABLE "chamber_members" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "owner" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "member_user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "role" text NOT NULL,
  "permissions" text[] NOT NULL DEFAULT '{}',
  "status" text NOT NULL DEFAULT 'ACTIVE',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "revoked_at" timestamptz,
  CONSTRAINT "chamber_member_role_check" CHECK ("role" IN ('CHAMBER_MANAGER','MOHORI','READ_ONLY_ASSISTANT')),
  CONSTRAINT "chamber_member_status_check" CHECK ("status" IN ('ACTIVE','SUSPENDED','REVOKED')),
  CONSTRAINT "chamber_member_not_owner" CHECK ("owner" <> "member_user_id"),
  CONSTRAINT "chamber_member_owner_user_unique" UNIQUE ("owner","member_user_id")
);
--> statement-breakpoint
CREATE INDEX "chamber_members_owner_status" ON "chamber_members" ("owner","status");
--> statement-breakpoint
CREATE INDEX "chamber_members_user_status" ON "chamber_members" ("member_user_id","status");
--> statement-breakpoint
CREATE TABLE "chamber_invitations" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "owner" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "invited_by" uuid NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
  "email" text NOT NULL,
  "token_hash" text NOT NULL UNIQUE,
  "role" text NOT NULL,
  "permissions" text[] NOT NULL DEFAULT '{}',
  "expires_at" timestamptz NOT NULL,
  "accepted_at" timestamptz,
  "revoked_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "chamber_invitation_role_check" CHECK ("role" IN ('CHAMBER_MANAGER','MOHORI','READ_ONLY_ASSISTANT')),
  CONSTRAINT "chamber_invitation_email_check" CHECK ("email" = lower(trim("email")) AND length("email") BETWEEN 3 AND 254)
);
--> statement-breakpoint
CREATE INDEX "chamber_invitations_owner_created" ON "chamber_invitations" ("owner","created_at" DESC);
--> statement-breakpoint
CREATE INDEX "chamber_invitations_pending_email" ON "chamber_invitations" ("email","expires_at") WHERE "accepted_at" IS NULL AND "revoked_at" IS NULL;
