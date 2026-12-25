import { defineAction, fail } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";

export default defineAction({
  description: "Rename a product category across the entire catalogue for the authorized store administrator.",
  schema: z.object({
    currentName: z.string().trim().min(1).max(80),
    newName: z.string().trim().min(2).max(80),
  }),
  run: async ({ currentName, newName }) => {
    assertStoreAdmin();
    if (currentName.toLowerCase() === newName.toLowerCase()) {
      fail("Choose a different category name.");
    }
    const db = getDb();
    const existing = await db.select({ category: schema.products.category }).from(schema.products);
    if (existing.some((row) => row.category.toLowerCase() === newName.toLowerCase())) {
      fail("A category with that name already exists.");
    }
    const changed = await db.update(schema.products)
      .set({ category: newName })
      .where(eq(schema.products.category, currentName))
      .returning({ id: schema.products.id });
    if (changed.length === 0) fail("Category not found.");
    return { renamed: currentName, category: newName, productsUpdated: changed.length };
  },
});
