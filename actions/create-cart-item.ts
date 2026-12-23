import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "Add a product to the caller's cart. If it is already in the cart, the quantity is increased by the given amount (upsert).",
  schema: z.object({
    productId: z.string().min(1).describe("Product id"),
    quantity: z.number().int().min(1).max(99).default(1).describe("Quantity to add"),
  }),
  run: async ({ productId, quantity }) => {
    const ownerEmail = getRequestUserEmail();
    if (!ownerEmail) fail("Not authenticated", { statusCode: 401 });
    const db = getDb();

    const [product] = await db
      .select({ id: schema.products.id })
      .from(schema.products)
      .where(eq(schema.products.id, productId))
      .limit(1);
    if (!product) fail("Product not found", { statusCode: 404 });

    const [row] = await db
      .insert(schema.cartItems)
      .values({
        id: crypto.randomUUID(),
        ownerEmail,
        productId,
        quantity,
      })
      .onConflictDoUpdate({
        target: [schema.cartItems.ownerEmail, schema.cartItems.productId],
        set: {
          quantity: sql`least(${schema.cartItems.quantity} + ${quantity}, 99)`,
        },
      })
      .returning();
    return row;
  },
});
