// App tables live here, defined with Drizzle's PostgreSQL builders. Local dev
// runs them on PGlite and hosted deploys on Postgres.
//
// After editing this file, run `pnpm db:generate` and restart the dev server
// (see `drizzle/START_HERE.md`).

import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  text,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// Shared product catalog (read-only to shoppers). Prices are whole PKR.
export const products = pgTable("products", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  price: integer("price").notNull(),
  originalPrice: integer("original_price"),
  image: text("image").notNull(),
  badge: text("badge"),
  description: text("description").notNull().default(""),
});

// Per-user cart rows. Every read/write is scoped by ownerEmail.
export const cartItems = pgTable(
  "cart_items",
  {
    id: text("id").primaryKey(),
    ownerEmail: text("owner_email"),
    city: text("city").notNull().default(""),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
  },
  (t) => [
    uniqueIndex("cart_items_owner_product_idx").on(t.ownerEmail, t.productId),
    index("cart_items_owner_idx").on(t.ownerEmail),
  ],
);

// Cash-on-delivery orders. Private to ownerEmail; total is whole PKR computed
// server-side from DB prices at checkout time.
export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    ownerEmail: text("owner_email"),
    city: text("city").notNull().default(""),
    customerName: text("customer_name").notNull(),
    phone: text("phone").notNull(),
    address: text("address").notNull(),
    email: text("email").notNull().default(""),
    giftBox: integer("gift_box").notNull().default(0),
    deliveryFee: integer("delivery_fee").notNull().default(0),
    total: integer("total").notNull(),
    paymentMethod: text("payment_method").notNull().default("cod"),
    status: text("status").notNull().default("pending"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`now()`),
  },
  (t) => [index("orders_owner_idx").on(t.ownerEmail)],
);

// Line items snapshot the product name and unit price at purchase time.
export const orderItems = pgTable(
  "order_items",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: text("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    unitPrice: integer("unit_price").notNull(),
    quantity: integer("quantity").notNull(),
  },
  (t) => [index("order_items_order_idx").on(t.orderId)],
);


// Customer product reviews. Public submissions are pending until approved by a store admin.
export const productReviews = pgTable(
  "product_reviews",
  {
    id: text("id").primaryKey(),
    productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    customerName: text("customer_name").notNull(),
    email: text("email").notNull(),
    website: text("website").notNull().default(""),
    rating: integer("rating").notNull(),
    review: text("review").notNull(),
    status: text("status").notNull().default("pending"),
    createdAt: text("created_at").notNull().default(sql`now()`),
  },
  (t) => [
    index("product_reviews_product_status_idx").on(t.productId, t.status),
    index("product_reviews_status_created_idx").on(t.status, t.createdAt),
    check("product_reviews_rating_check", sql`${t.rating} BETWEEN 1 AND 5`),
    check("product_reviews_status_check", sql`${t.status} IN ('pending', 'approved', 'rejected')`),
  ],
);
