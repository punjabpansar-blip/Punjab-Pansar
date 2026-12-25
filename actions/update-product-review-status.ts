import { defineAction, fail } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "../server/db.js";
import { assertStoreAdmin } from "../server/store-admin.js";

export default defineAction({
  description: "Approve or reject a customer product review.",
  schema: z.object({ id: z.string().min(1), status: z.enum(["approved", "rejected", "pending"]) }),
  run: async ({ id, status }) => {
    assertStoreAdmin();
    const [row] = await getDb().update(schema.productReviews).set({ status }).where(eq(schema.productReviews.id, id)).returning();
    if (!row) fail("Review not found.", { statusCode: 404 });
    return row;
  },
});
