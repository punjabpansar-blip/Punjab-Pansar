import { defineAction } from "@agent-native/core/action";
import { asc } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";

export default defineAction({
  description: "List storefront products for the authorized store administrator.",
  schema: z.object({}),
  http: { method: "GET" },
  readOnly: true,
  run: async () => {
    assertStoreAdmin();
    return getDb()
      .select()
      .from(schema.products)
      .orderBy(asc(schema.products.category), asc(schema.products.name));
  },
});
