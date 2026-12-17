CREATE TYPE "public"."consultation_status" AS ENUM('REQUESTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."lawyer_status" AS ENUM('PENDING', 'VERIFIED', 'SUSPENDED');--> statement-breakpoint
CREATE TABLE "lawyers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"full_name" text NOT NULL,
	"bar_council_id" text,
	"bar_association" text NOT NULL,
	"court_jurisdiction" text NOT NULL,
	"practice_areas" text[] NOT NULL,
	"district" text NOT NULL,
	"sub_division" text,
	"chamber_address" text,
	"latitude" double precision NOT NULL,
	"longitude" double precision NOT NULL,
	"portfolio_url" text,
	"consultation_fee_inr" integer,
	"phone_whatsapp" text,
	"is_available_now" boolean DEFAULT false NOT NULL,
	"status" "lawyer_status" DEFAULT 'PENDING' NOT NULL,
	CONSTRAINT "lawyers_user_id_unique" UNIQUE("user_id"),
	CONSTRAINT "lawyers_bar_council_id_unique" UNIQUE("bar_council_id"),
	CONSTRAINT "lawyer_location" CHECK ("lawyers"."latitude" between -90 and 90 and "lawyers"."longitude" between -180 and 180),
	CONSTRAINT "lawyer_fee" CHECK ("lawyers"."consultation_fee_inr" >= 0),
	CONSTRAINT "lawyer_practices" CHECK (cardinality("lawyers"."practice_areas") > 0)
);
--> statement-breakpoint
CREATE TABLE "legal_consultations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"citizen_id" uuid NOT NULL,
	"lawyer_id" uuid NOT NULL,
	"tracker_id" uuid,
	"case_category" text NOT NULL,
	"preferred_date" date NOT NULL,
	"preferred_slot" text NOT NULL,
	"case_summary" text,
	"status" "consultation_status" DEFAULT 'REQUESTED' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "lawyers" ADD CONSTRAINT "lawyers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lawyers" ADD CONSTRAINT "lawyers_district_districts_name_fk" FOREIGN KEY ("district") REFERENCES "public"."districts"("name") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "legal_consultations" ADD CONSTRAINT "legal_consultations_citizen_id_users_id_fk" FOREIGN KEY ("citizen_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_consultations" ADD CONSTRAINT "legal_consultations_lawyer_id_lawyers_id_fk" FOREIGN KEY ("lawyer_id") REFERENCES "public"."lawyers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_consultations" ADD CONSTRAINT "legal_consultations_tracker_id_customer_trackers_id_fk" FOREIGN KEY ("tracker_id") REFERENCES "public"."customer_trackers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "lawyers_status_district" ON "lawyers" USING btree ("status","district");--> statement-breakpoint
CREATE INDEX "consultations_citizen_date" ON "legal_consultations" USING btree ("citizen_id","preferred_date");--> statement-breakpoint
CREATE INDEX "consultations_lawyer_date" ON "legal_consultations" USING btree ("lawyer_id","preferred_date");--> statement-breakpoint
CREATE UNIQUE INDEX "consultations_active_request" ON "legal_consultations" USING btree ("citizen_id","lawyer_id","preferred_date","preferred_slot") WHERE "legal_consultations"."status" in ('REQUESTED','CONFIRMED');--> statement-breakpoint
CREATE UNIQUE INDEX "consultations_confirmed_slot" ON "legal_consultations" USING btree ("lawyer_id","preferred_date","preferred_slot") WHERE "legal_consultations"."status" = 'CONFIRMED';