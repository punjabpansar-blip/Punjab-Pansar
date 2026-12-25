import { defineAction } from "@agent-native/core/action";
import { asc, count } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";

export default defineAction({
  description: "List product categories for the authorized store administrator.",
  schema: z.object({}),
  http: { method: "GET" },
  readOnly: true,
  run: async () => {
    assertStoreAdmin();
    return getDb().select({
      name: schema.products.category,
      productCount: count(),
    }).from(schema.products)
      .groupBy(schema.products.category)
      .orderBy(asc(schema.products.category));
  },
});
