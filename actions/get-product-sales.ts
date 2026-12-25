import { defineAction } from "@agent-native/core/action";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "Return the live number of units delivered for a product, based on non-cancelled completed order records.",
  schema: z.object({
    productId: z.string().min(1),
  }),
  http: { method: "GET" },
  readOnly: true,
  requiresAuth: false,
  run: async ({ productId }) => {
    const [result] = await getDb()
      .select({
        soldCount: sql<number>`coalesce(sum(${schema.orderItems.quantity}), 0)::int`,
      })
      .from(schema.orderItems)
      .innerJoin(schema.orders, eq(schema.orderItems.orderId, schema.orders.id))
      .where(and(
        eq(schema.orderItems.productId, productId),
        eq(schema.orders.status, "delivered"),
      ));
    return { soldCount: Number(result?.soldCount ?? 0) };
  },
});
