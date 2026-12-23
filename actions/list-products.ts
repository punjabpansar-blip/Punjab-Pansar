import { defineAction } from "@agent-native/core/action";
import { asc } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "List all shop products, grouped-friendly order (category, name).",
  schema: z.object({
    category: z.string().optional().describe("Optional category filter"),
  }),
  http: { method: "GET" },
  readOnly: true,
  requiresAuth: false,
  run: async ({ category }) => {
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.products)
      .orderBy(asc(schema.products.category), asc(schema.products.name));
    return category ? rows.filter((r) => r.category === category) : rows;
  },
});
