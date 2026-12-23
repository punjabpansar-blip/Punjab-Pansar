import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "List the caller's orders, newest first, each with its line items.",
  schema: z.object({
    limit: z.number().int().min(1).max(100).default(50).describe("Max orders"),
  }),
  http: { method: "GET" },
  run: async ({ limit }) => {
    const ownerEmail = getRequestUserEmail();
    if (!ownerEmail) fail("Not authenticated", { statusCode: 401 });
    const db = getDb();
    const orders = await db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.ownerEmail, ownerEmail))
      .orderBy(desc(schema.orders.createdAt))
      .limit(limit);
    if (orders.length === 0) return [];
    const items = await db
      .select()
      .from(schema.orderItems)
      .where(
        inArray(
          schema.orderItems.orderId,
          orders.map((o) => o.id),
        ),
      );
    return orders.map((o) => ({
      ...o,
      items: items.filter((i) => i.orderId === o.id),
    }));
  },
});
