import { defineAction, fail } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "Submit a customer review for a product. Reviews are stored pending moderation.",
  schema: z.object({
    productId: z.string().min(1),
    customerName: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(254),
    website: z.string().trim().max(300).default(""),
    rating: z.number().int().min(1).max(5),
    review: z.string().trim().min(10).max(1200),
  }),
  requiresAuth: false,
  run: async ({ productId, customerName, email, website, rating, review }) => {
    const db = getDb();
    const [product] = await db.select({ id: schema.products.id }).from(schema.products).where(eq(schema.products.id, productId)).limit(1);
    if (!product) fail("Product not found.", { statusCode: 404 });
    const [row] = await db.insert(schema.productReviews).values({
      id: crypto.randomUUID(), productId, customerName, email, website, rating, review, status: "pending",
    }).returning();
    return { id: row.id, status: row.status, message: "Thank you. Your review has been submitted for approval." };
  },
});
