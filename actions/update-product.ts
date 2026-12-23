import { defineAction, fail } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";
import { productInputSchema } from "../server/product-input.js";

export default defineAction({
  description: "Update a product in the public storefront catalog.",
  schema: productInputSchema.extend({ id: z.string().min(1) }),
  run: async ({ id, ...product }) => {
    assertStoreAdmin();
    const [row] = await getDb()
      .update(schema.products)
      .set(product)
      .where(eq(schema.products.id, id))
      .returning();
    if (!row) fail("Product not found.", { statusCode: 404 });
    return row;
  },
});
