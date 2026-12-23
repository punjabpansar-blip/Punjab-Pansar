import { defineAction } from "@agent-native/core/action";
import { desc, inArray } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";

export default defineAction({
  description: "List all customer orders for the authorized Punjab Pansar store administrator, newest first, with line items.",
  schema: z.object({ limit: z.number().int().min(1).max(200).default(100) }),
  http: { method: "GET" },
  readOnly: true,
  run: async ({ limit }) => {
    assertStoreAdmin();
    const db = getDb();
    const orders = await db.select().from(schema.orders)
      .orderBy(desc(schema.orders.createdAt)).limit(limit);
    if (orders.length === 0) return [];
    const items = await db.select().from(schema.orderItems)
      .where(inArray(schema.orderItems.orderId, orders.map((order) => order.id)));
    return orders.map((order) => ({
      ...order,
      items: items.filter((item) => item.orderId === order.id),
    }));
  },
});
