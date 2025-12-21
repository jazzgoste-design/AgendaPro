CREATE TABLE "custom_daily_slots" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"date" date NOT NULL,
	"time" text NOT NULL,
	"status" text DEFAULT 'Livre' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "auto_approval" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "whatsapp_reminders" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "last_six_month_reset_date" timestamp DEFAULT now();--> statement-breakpoint
ALTER TABLE "custom_daily_slots" ADD CONSTRAINT "custom_daily_slots_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;