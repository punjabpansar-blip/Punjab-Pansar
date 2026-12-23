CREATE TABLE "cart_items" (
	"id" text PRIMARY KEY NOT NULL,
	"owner_email" text NOT NULL,
	"product_id" text NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"price" integer NOT NULL,
	"original_price" integer,
	"image" text NOT NULL,
	"badge" text
);
--> statement-breakpoint
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "cart_items_owner_product_idx" ON "cart_items" USING btree ("owner_email","product_id");--> statement-breakpoint
CREATE INDEX "cart_items_owner_idx" ON "cart_items" USING btree ("owner_email");--> statement-breakpoint
INSERT INTO "products" ("id", "name", "category", "price", "original_price", "image", "badge") VALUES
	('prod-sidr-honey-500', 'Sidr Honey (Pure, 500g)', 'Honey', 3800, 4500, '/images/products/sidr-honey-500.jpg', 'Best Seller'),
	('prod-acacia-honey-500', 'Acacia Wild Honey (500g)', 'Honey', 2400, NULL, '/images/products/acacia-honey-500.jpg', NULL),
	('prod-ajwa-dates-500', 'Ajwa Dates Madina (500g)', 'Dry Fruits', 2900, 3200, '/images/products/ajwa-dates-500.jpg', 'Premium'),
	('prod-goji-berries-250', 'Goji Berries (250g)', 'Berries', 1800, 2200, '/images/products/goji-berries-250.jpg', 'Sale'),
	('prod-dried-cranberries-250', 'Dried Cranberries (250g)', 'Berries', 1250, NULL, '/images/products/dried-cranberries-250.jpg', NULL),
	('prod-mulberries-250', 'White Mulberries (250g)', 'Berries', 950, NULL, '/images/products/mulberries-250.jpg', 'New'),
	('prod-kalonji-200', 'Kalonji Black Seed (200g)', 'Herbs & Seeds', 450, NULL, '/images/products/kalonji-200.jpg', NULL),
	('prod-black-seed-oil-100', 'Black Seed Oil (100ml)', 'Oils', 1100, 1350, '/images/products/black-seed-oil-100.jpg', 'Sale'),
	('prod-ashwagandha-100', 'Ashwagandha Root Powder (100g)', 'Herbs & Seeds', 780, NULL, '/images/products/ashwagandha-100.jpg', NULL),
	('prod-sanamakki-100', 'Sana Makki Leaves (100g)', 'Herbs & Seeds', 520, NULL, '/images/products/sanamakki-100.jpg', NULL),
	('prod-green-tea-herbal-100', 'Herbal Detox Qehwa Blend (100g)', 'Herbal Tea', 650, 800, '/images/products/qehwa-blend-100.jpg', 'Sale'),
	('prod-rose-petals-100', 'Dried Rose Petals Gulab (100g)', 'Herbal Tea', 480, NULL, '/images/products/rose-petals-100.jpg', 'New'),
	('prod-shilajit-20', 'Himalayan Shilajit Resin (20g)', 'Wellness', 3200, 3800, '/images/products/shilajit-20.jpg', 'Premium');
