import { defineAction, fail } from "@agent-native/core/action";
import { asc, count, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";

export default defineAction({
  description: "List product categories and rename a category across the catalogue for the authorized store administrator.",
  schema: z.discriminatedUnion("operation", [
    z.object({ operation: z.literal("list") }),
    z.object({
      operation: z.literal("rename"),
      currentName: z.string().trim().min(1).max(80),
      newName: z.string().trim().min(2).max(80),
    }),
  ]),
  run: async (input) => {
    assertStoreAdmin();
    const db = getDb();
    if (input.operation === "rename") {
      if (input.currentName.toLowerCase() === input.newName.toLowerCase()) {
        fail("Choose a different category name.");
      }
      const existing = await db.select({ category: schema.products.category })
        .from(schema.products);
      if (existing.some((row) => row.category.toLowerCase() === input.newName.toLowerCase())) {
        fail("A category with that name already exists.");
      }
      const changed = await db.update(schema.products)
        .set({ category: input.newName })
        .where(eq(schema.products.category, input.currentName))
        .returning({ id: schema.products.id });
      return { renamed: input.currentName, category: input.newName, productsUpdated: changed.length };
    }
    return db.select({
      name: schema.products.category,
      productCount: count(),
    }).from(schema.products)
      .groupBy(schema.products.category)
      .orderBy(asc(schema.products.category));
  },
});
