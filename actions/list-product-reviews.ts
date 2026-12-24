import { defineAction } from "@agent-native/core/action";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "List approved public reviews for a product.",
  schema: z.object({ productId: z.string().min(1) }),
  http: { method: "GET" },
  readOnly: true,
  requiresAuth: false,
  run: async ({ productId }) => getDb().select({
    id: schema.productReviews.id,
    customerName: schema.productReviews.customerName,
    rating: schema.productReviews.rating,
    review: schema.productReviews.review,
    createdAt: schema.productReviews.createdAt,
  }).from(schema.productReviews).where(and(
    eq(schema.productReviews.productId, productId),
    eq(schema.productReviews.status, "approved"),
  )).orderBy(desc(schema.productReviews.createdAt)).limit(100),
});
