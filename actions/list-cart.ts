import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "List the caller's cart items joined with product details.",
  schema: z.object({}),
  http: { method: "GET" },
  run: async () => {
    const ownerEmail = getRequestUserEmail();
    if (!ownerEmail) fail("Not authenticated", { statusCode: 401 });
    const db = getDb();
    return db
      .select({
        id: schema.cartItems.id,
        productId: schema.cartItems.productId,
        quantity: schema.cartItems.quantity,
        name: schema.products.name,
        category: schema.products.category,
        price: schema.products.price,
        originalPrice: schema.products.originalPrice,
        image: schema.products.image,
        badge: schema.products.badge,
      })
      .from(schema.cartItems)
      .innerJoin(
        schema.products,
        eq(schema.cartItems.productId, schema.products.id),
      )
      .where(eq(schema.cartItems.ownerEmail, ownerEmail))
      .orderBy(asc(schema.products.name));
  },
});
