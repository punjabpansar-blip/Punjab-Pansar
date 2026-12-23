import { defineAction } from "@agent-native/core/action";

import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";
import { productInputSchema } from "../server/product-input.js";

export default defineAction({
  description: "Create a product in the public storefront catalog.",
  schema: productInputSchema,
  run: async (product) => {
    assertStoreAdmin();
    const slug = product.name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48);
    const [row] = await getDb()
      .insert(schema.products)
      .values({ id: `${slug || "product"}-${crypto.randomUUID().slice(0, 8)}`, ...product })
      .returning();
    return row;
  },
});
