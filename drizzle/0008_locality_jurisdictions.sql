CREATE TABLE "locality_jurisdictions" (
 "id" serial PRIMARY KEY,
 "locality_id" integer NOT NULL,
 "kind" text NOT NULL,
 "authority_id" text NOT NULL,
 "authority_name" text NOT NULL,
 "source" text NOT NULL,
 "checked" date NOT NULL,
 "evidence" text NOT NULL,
 "status" text NOT NULL DEFAULT 'DRAFT',
 "verified_on" date,
 "revision" integer NOT NULL DEFAULT 1,
 CONSTRAINT "locality_jurisdiction_kind" CHECK (kind IN ('ASSEMBLY','PARLIAMENT','POLICE')),
 CONSTRAINT "locality_jurisdiction_status" CHECK (status IN ('DRAFT','VERIFIED','PUBLISHED')),
 CONSTRAINT "locality_jurisdiction_verified" CHECK ((status = 'DRAFT' AND verified_on IS NULL) OR (status <> 'DRAFT' AND verified_on IS NOT NULL)),
 CONSTRAINT "locality_jurisdiction_identity" UNIQUE (locality_id,kind,authority_id)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "locality_jurisdiction_one_published" ON "locality_jurisdictions" (locality_id,kind) WHERE status = 'PUBLISHED';
