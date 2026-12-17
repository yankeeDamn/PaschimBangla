CREATE TABLE "chamber_cases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner" uuid NOT NULL,
	"client" uuid NOT NULL,
	"title" text NOT NULL,
	"status" text DEFAULT 'OPEN' NOT NULL,
	"hearing" date,
	"notes" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chamber_clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner" uuid NOT NULL,
	"name" text NOT NULL,
	"phone" text,
	"intake" jsonb DEFAULT '{}'::jsonb NOT NULL,
	CONSTRAINT "chamber_client_owner" UNIQUE("id","owner")
);
--> statement-breakpoint
CREATE TABLE "chamber_intakes" (
	"owner" uuid PRIMARY KEY NOT NULL,
	"fields" text[] NOT NULL
);
--> statement-breakpoint
ALTER TABLE "chamber_cases" ADD CONSTRAINT "chamber_cases_owner_users_id_fk" FOREIGN KEY ("owner") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chamber_cases" ADD CONSTRAINT "chamber_cases_client_owner_chamber_clients_id_owner_fk" FOREIGN KEY ("client","owner") REFERENCES "public"."chamber_clients"("id","owner") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chamber_clients" ADD CONSTRAINT "chamber_clients_owner_users_id_fk" FOREIGN KEY ("owner") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chamber_intakes" ADD CONSTRAINT "chamber_intakes_owner_users_id_fk" FOREIGN KEY ("owner") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "chamber_owner_hearing" ON "chamber_cases" USING btree ("owner","hearing");