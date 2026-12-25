ALTER TABLE "orders" ADD COLUMN "email" text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "gift_box" integer NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivery_fee" integer NOT NULL DEFAULT 0;
