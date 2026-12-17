CREATE TABLE "notice_reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner" uuid NOT NULL,
	"advocate" uuid NOT NULL,
	"draft" text NOT NULL,
	"state" text DEFAULT 'SUBMITTED' NOT NULL,
	"feedback" text,
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notice_state" CHECK ("notice_reviews"."state" in ('SUBMITTED','APPROVED','RETURNED'))
);
--> statement-breakpoint
ALTER TABLE "notice_reviews" ADD CONSTRAINT "notice_reviews_owner_users_id_fk" FOREIGN KEY ("owner") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notice_reviews" ADD CONSTRAINT "notice_reviews_advocate_lawyers_id_fk" FOREIGN KEY ("advocate") REFERENCES "public"."lawyers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "notice_owner" ON "notice_reviews" USING btree ("owner");--> statement-breakpoint
CREATE INDEX "notice_advocate" ON "notice_reviews" USING btree ("advocate");