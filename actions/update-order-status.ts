import { defineAction, fail } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";

export default defineAction({
  description: "Update a customer order status for the authorized Punjab Pansar store administrator.",
  schema: z.object({
    id: z.string().min(1),
    status: z.enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]),
  }),
  run: async ({ id, status }) => {
    assertStoreAdmin();
    const [row] = await getDb().update(schema.orders).set({ status })
      .where(eq(schema.orders.id, id)).returning();
    if (!row) fail("Order not found.", { statusCode: 404 });
    return row;
  },
});
