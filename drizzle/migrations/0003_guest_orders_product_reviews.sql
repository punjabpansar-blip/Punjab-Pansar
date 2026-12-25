ALTER TABLE "orders" ALTER COLUMN "owner_email" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "city" text DEFAULT '' NOT NULL;
--> statement-breakpoint
CREATE TABLE "product_reviews" (
  "id" text PRIMARY KEY NOT NULL,
  "product_id" text NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
  "customer_name" text NOT NULL,
  "rating" integer NOT NULL,
  "review" text NOT NULL,
  "status" text DEFAULT 'pending' NOT NULL,
  "created_at" text DEFAULT now() NOT NULL,
  CONSTRAINT "product_reviews_rating_check" CHECK ("rating" BETWEEN 1 AND 5),
  CONSTRAINT "product_reviews_status_check" CHECK ("status" IN ('pending', 'approved', 'rejected'))
);
--> statement-breakpoint
CREATE INDEX "product_reviews_product_status_idx" ON "product_reviews" USING btree ("product_id", "status");
--> statement-breakpoint
CREATE INDEX "product_reviews_status_created_idx" ON "product_reviews" USING btree ("status", "created_at");
