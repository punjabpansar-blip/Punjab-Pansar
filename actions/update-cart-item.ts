import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "Set the quantity of one of the caller's cart items.",
  schema: z.object({
    id: z.string().min(1).describe("Cart item id"),
    quantity: z.number().int().min(1).max(99).describe("New quantity"),
  }),
  run: async ({ id, quantity }) => {
    const ownerEmail = getRequestUserEmail();
    if (!ownerEmail) fail("Not authenticated", { statusCode: 401 });
    const db = getDb();
    const [row] = await db
      .update(schema.cartItems)
      .set({ quantity })
      .where(
        and(
          eq(schema.cartItems.id, id),
          eq(schema.cartItems.ownerEmail, ownerEmail),
        ),
      )
      .returning();
    if (!row) fail("Cart item not found", { statusCode: 404 });
    return row;
  },
});
