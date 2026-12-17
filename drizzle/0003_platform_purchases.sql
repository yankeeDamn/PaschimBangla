CREATE TABLE "platform_audit" (
	"id" serial PRIMARY KEY NOT NULL,
	"actor" uuid,
	"subject" text NOT NULL,
	"event" text NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "platform_purchases" (
	"id" uuid PRIMARY KEY NOT NULL,
	"owner" uuid NOT NULL,
	"product" text NOT NULL,
	"amount" integer NOT NULL,
	"state" text DEFAULT 'PENDING' NOT NULL,
	"tracker_id" uuid,
	"document_kind" text,
	"draft" text,
	"language" text,
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	"paid" timestamp with time zone,
	"starts" timestamp with time zone,
	"expires" timestamp with time zone,
	CONSTRAINT "platform_price" CHECK (("platform_purchases"."product"='DOCUMENT_PACK' AND "platform_purchases"."amount"=99) OR ("platform_purchases"."product"='CHAMBER_PRO' AND "platform_purchases"."amount"=799))
);
--> statement-breakpoint
ALTER TABLE "platform_audit" ADD CONSTRAINT "platform_audit_actor_users_id_fk" FOREIGN KEY ("actor") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform_purchases" ADD CONSTRAINT "platform_purchases_owner_users_id_fk" FOREIGN KEY ("owner") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platform_purchases" ADD CONSTRAINT "platform_purchases_tracker_id_customer_trackers_id_fk" FOREIGN KEY ("tracker_id") REFERENCES "public"."customer_trackers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "purchase_owner" ON "platform_purchases" USING btree ("owner");