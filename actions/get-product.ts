import { defineAction, fail } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "Get one product by id, including its public description and price.",
  schema: z.object({
    id: z.string().min(1).describe("Product id from the catalog"),
  }),
  http: { method: "GET" },
  readOnly: true,
  requiresAuth: false,
  run: async ({ id }) => {
    const [product] = await getDb()
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, id))
      .limit(1);
    if (!product) fail("Product not found", { statusCode: 404 });
    return product;
  },
});
