import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "Place a cash-on-delivery order from the caller's current cart. Prices come from the database, the cart is cleared in the same transaction. Returns the order id and total in PKR.",
  schema: z.object({
    customerName: z
      .string()
      .trim()
      .min(2, "Name is too short")
      .max(100)
      .describe("Customer full name"),
    phone: z
      .string()
      .trim()
      .transform((v) => v.replace(/[\s\-()]/g, ""))
      .pipe(
        z
          .string()
          .regex(/^\+?[0-9]{10,15}$/, "Enter a valid phone number"),
      )
      .describe("Contact phone number, e.g. 03001234567"),
    address: z
      .string()
      .trim()
      .min(10, "Address is too short")
      .max(500)
      .describe("Full delivery address"),
  }),
  run: async ({ customerName, phone, address }) => {
    const ownerEmail = getRequestUserEmail();
    if (!ownerEmail) fail("Not authenticated", { statusCode: 401 });
    const db = getDb();

    return db.transaction(async (tx) => {
      // Atomically claim the caller's cart rows (a concurrent duplicate
      // submit sees zero rows after this commits).
      const cart = await tx
        .delete(schema.cartItems)
        .where(eq(schema.cartItems.ownerEmail, ownerEmail))
        .returning({
          productId: schema.cartItems.productId,
          quantity: schema.cartItems.quantity,
        });
      if (cart.length === 0) fail("Your cart is empty", { statusCode: 400 });

      const productRows = await tx
        .select()
        .from(schema.products)
        .where(
          inArray(
            schema.products.id,
            cart.map((c) => c.productId),
          ),
        );
      const byId = new Map(productRows.map((p) => [p.id, p]));

      let total = 0;
      const lines = cart.map((c) => {
        const product = byId.get(c.productId);
        if (!product) fail("A cart product is no longer available", { statusCode: 409 });
        total += product.price * c.quantity;
        return {
          id: crypto.randomUUID(),
          productId: product.id,
          name: product.name,
          unitPrice: product.price,
          quantity: c.quantity,
        };
      });

      const orderId = crypto.randomUUID();
      await tx.insert(schema.orders).values({
        id: orderId,
        ownerEmail,
        customerName,
        phone,
        address,
        total,
        paymentMethod: "cod",
        status: "pending",
      });
      await tx
        .insert(schema.orderItems)
        .values(lines.map((l) => ({ ...l, orderId })));

      return { orderId, total };
    });
  },
});
