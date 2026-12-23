import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "Remove one of the caller's cart items.",
  schema: z.object({
    id: z.string().min(1).describe("Cart item id"),
  }),
  http: { method: "DELETE" },
  run: async ({ id }) => {
    const ownerEmail = getRequestUserEmail();
    if (!ownerEmail) fail("Not authenticated", { statusCode: 401 });
    const db = getDb();
    const [row] = await db
      .delete(schema.cartItems)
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
