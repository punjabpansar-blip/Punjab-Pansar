/**
 * See what the user is currently looking at on screen.
 *
 * Reads and returns the current navigation state from application state.
 *
 * Usage:
 *   pnpm action view-screen
 */

import { defineAction } from "@agent-native/core/action";
import { readAppState } from "@agent-native/core/application-state";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "See the current store screen. On /products/:productId, also returns the visible product's id, name, category, and price.",
  schema: z.object({}),
  http: false,
  readOnly: true,
  run: async () => {
    const navigation = await readAppState("navigation");

    const screen: Record<string, unknown> = {};
    if (navigation) screen.navigation = navigation;
    const productId =
      navigation && typeof navigation === "object" && "productId" in navigation
        ? navigation.productId
        : undefined;
    if (typeof productId === "string") {
      const [product] = await getDb()
        .select({ id: schema.products.id, name: schema.products.name, category: schema.products.category, price: schema.products.price })
        .from(schema.products)
        .where(eq(schema.products.id, productId))
        .limit(1);
      if (product) screen.product = product;
    }

    if (Object.keys(screen).length === 0) {
      return "No application state found. Is the app running?";
    }
    return screen;
  },
});
