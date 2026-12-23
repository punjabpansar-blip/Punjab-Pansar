import { defineAction, fail } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";

export default defineAction({
  description: "Delete a product from the public storefront catalog.",
  schema: z.object({ id: z.string().min(1) }),
  run: async ({ id }) => {
    assertStoreAdmin();
    const [row] = await getDb()
      .delete(schema.products)
      .where(eq(schema.products.id, id))
      .returning({ id: schema.products.id });
    if (!row) fail("Product not found.", { statusCode: 404 });
    return row;
  },
});
