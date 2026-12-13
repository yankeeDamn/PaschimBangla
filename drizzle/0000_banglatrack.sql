CREATE TYPE "public"."user_role" AS ENUM('SUPER_ADMIN', 'CUSTOMER');--> statement-breakpoint
CREATE TYPE "public"."tracker_status" AS ENUM('PENDING', 'SUBMITTED', 'FOLLOW_UP_DUE', 'RESOLVED');--> statement-breakpoint
CREATE TABLE "auth_windows" (
	"key" text PRIMARY KEY NOT NULL,
	"attempts" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "districts" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"division" text NOT NULL,
	"geojson_key" text NOT NULL,
	"hq_town" text,
	"dm_name" text,
	"dm_phone" text,
	"dm_email" text,
	"official_portal_url" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "districts_name_unique" UNIQUE("name"),
	CONSTRAINT "districts_slug_unique" UNIQUE("slug"),
	CONSTRAINT "districts_geojson_key_unique" UNIQUE("geojson_key")
);
--> statement-breakpoint
CREATE TABLE "action_guides" (
	"id" serial PRIMARY KEY NOT NULL,
	"category" text NOT NULL,
	"title" text NOT NULL,
	"steps" jsonb NOT NULL,
	"required_documents" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"timeline" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "action_guides_category_unique" UNIQUE("category")
);
--> statement-breakpoint
CREATE TABLE "police_jurisdictions" (
	"id" serial PRIMARY KEY NOT NULL,
	"district_id" integer NOT NULL,
	"jurisdiction_name" text NOT NULL,
	"head_designation" text NOT NULL,
	"officer_name" text,
	"control_room_phone" text,
	"official_email" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "jurisdiction_district_name" UNIQUE("district_id","jurisdiction_name"),
	CONSTRAINT "jurisdiction_district_id" UNIQUE("district_id","id"),
	CONSTRAINT "jurisdiction_designation" CHECK (head_designation in ('Superintendent of Police (SP)', 'Commissioner of Police (CP)'))
);
--> statement-breakpoint
CREATE TABLE "mlas" (
	"id" serial PRIMARY KEY NOT NULL,
	"district_id" integer NOT NULL,
	"constituency_no" integer NOT NULL,
	"constituency_name" text NOT NULL,
	"mla_name" text NOT NULL,
	"party" text NOT NULL,
	"contact_info" text,
	CONSTRAINT "mlas_constituency_no_unique" UNIQUE("constituency_no")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "state_governance" (
	"id" serial PRIMARY KEY NOT NULL,
	"state_name" text DEFAULT 'West Bengal' NOT NULL,
	"ruling_party" text,
	"chief_minister" text,
	"governor" text,
	"emergency_helplines" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "one_state" CHECK (id = 1)
);
--> statement-breakpoint
CREATE TABLE "police_stations" (
	"id" serial PRIMARY KEY NOT NULL,
	"district_id" integer NOT NULL,
	"jurisdiction_id" integer NOT NULL,
	"station_name" text NOT NULL,
	"officer_in_charge" text,
	"pin_codes" text,
	"landline" text,
	"mobile" text,
	"address" text,
	CONSTRAINT "station_jurisdiction_name" UNIQUE("jurisdiction_id","station_name"),
	CONSTRAINT "station_district_id" UNIQUE("district_id","id")
);
--> statement-breakpoint
CREATE TABLE "customer_trackers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"district_id" integer NOT NULL,
	"police_station_id" integer,
	"category" text NOT NULL,
	"reference_number" text NOT NULL,
	"title" text NOT NULL,
	"status" "tracker_status" DEFAULT 'PENDING' NOT NULL,
	"filed_date" date NOT NULL,
	"next_followup_date" date,
	"notes" text,
	"completed_checklist_steps" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"guide_snapshot" jsonb,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" "user_role" DEFAULT 'CUSTOMER' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_normal_email" CHECK (email = lower(trim(email)))
);
--> statement-breakpoint
ALTER TABLE "police_jurisdictions" ADD CONSTRAINT "police_jurisdictions_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mlas" ADD CONSTRAINT "mlas_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "police_stations" ADD CONSTRAINT "police_stations_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "police_stations" ADD CONSTRAINT "station_jurisdiction_in_district" FOREIGN KEY ("district_id","jurisdiction_id") REFERENCES "public"."police_jurisdictions"("district_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_trackers" ADD CONSTRAINT "customer_trackers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_trackers" ADD CONSTRAINT "customer_trackers_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_trackers" ADD CONSTRAINT "customer_trackers_police_station_id_police_stations_id_fk" FOREIGN KEY ("police_station_id") REFERENCES "public"."police_stations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_trackers" ADD CONSTRAINT "tracker_station_in_district" FOREIGN KEY ("district_id","police_station_id") REFERENCES "public"."police_stations"("district_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "auth_windows_expiry" ON "auth_windows" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "mlas_district" ON "mlas" USING btree ("district_id");--> statement-breakpoint
CREATE INDEX "sessions_expiry" ON "sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "tracker_owner_district" ON "customer_trackers" USING btree ("user_id","district_id");