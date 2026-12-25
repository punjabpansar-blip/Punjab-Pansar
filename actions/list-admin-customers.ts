import { defineAction } from "@agent-native/core/action";
import { desc } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";

export default defineAction({
  description: "Build a customer directory from recorded orders for the authorized Punjab Pansar administrator.",
  schema: z.object({}),
  http: { method: "GET" },
  readOnly: true,
  run: async () => {
    assertStoreAdmin();
    const orders = await getDb().select().from(schema.orders).orderBy(desc(schema.orders.createdAt));
    const customers = new Map<string, {
      customerName: string; phone: string; email: string; address: string;
      orderCount: number; lifetimeValue: number; lastOrderAt: string;
    }>();
    for (const order of orders) {
      const key = order.phone.trim().replace(/[\s\-()]/g, "") || (order.ownerEmail ?? "").toLowerCase();
      const current = customers.get(key);
      if (current) {
        current.orderCount += 1;
        if (order.status !== "cancelled") current.lifetimeValue += order.total;
      } else {
        customers.set(key, {
          customerName: order.customerName,
          phone: order.phone,
          email: order.ownerEmail ?? "",
          address: order.address,
          orderCount: 1,
          lifetimeValue: order.status === "cancelled" ? 0 : order.total,
          lastOrderAt: order.createdAt,
        });
      }
    }
    return [...customers.values()].sort((a, b) => b.lastOrderAt.localeCompare(a.lastOrderAt));
  },
});
