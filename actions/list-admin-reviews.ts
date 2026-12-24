import { defineAction } from "@agent-native/core/action";
import { desc } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";

export default defineAction({
  description: "List product reviews for moderation by the authorized store administrator.",
  schema: z.object({ limit: z.number().int().min(1).max(300).default(200) }),
  http: { method: "GET" },
  readOnly: true,
  run: async ({ limit }) => {
    assertStoreAdmin();
    const [reviews, products] = await Promise.all([
      getDb().select().from(schema.productReviews).orderBy(desc(schema.productReviews.createdAt)).limit(limit),
      getDb().select({ id: schema.products.id, name: schema.products.name }).from(schema.products),
    ]);
    const names = new Map(products.map((product) => [product.id, product.name]));
    return reviews.map((review) => ({ ...review, productName: names.get(review.productId) ?? "Deleted product" }));
  },
});
