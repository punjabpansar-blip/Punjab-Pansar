import { defineAction } from "@agent-native/core/action";
import { desc } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";

export default defineAction({
  description: "Get live store overview metrics and recent orders for the authorized Punjab Pansar administrator.",
  schema: z.object({}),
  http: { method: "GET" },
  readOnly: true,
  run: async () => {
    assertStoreAdmin();
    const db = getDb();
    const [products, orders] = await Promise.all([
      db.select().from(schema.products),
      db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)),
    ]);
    const activeOrders = orders.filter((order) => order.status !== "cancelled");
    return {
      productCount: products.length,
      orderCount: orders.length,
      pendingCount: orders.filter((order) => order.status === "pending").length,
      activeOrderValue: activeOrders.reduce((sum, order) => sum + order.total, 0),
      recentOrders: orders.slice(0, 6),
    };
  },
});
