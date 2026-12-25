ALTER TABLE "product_reviews" ADD COLUMN "email" text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE "product_reviews" ALTER COLUMN "email" DROP DEFAULT;
ALTER TABLE "product_reviews" ADD COLUMN "website" text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE "product_reviews" ALTER COLUMN "website" DROP DEFAULT;
