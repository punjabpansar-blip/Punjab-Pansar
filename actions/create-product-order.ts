import { defineAction, fail } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "Create a guest cash-on-delivery order for one product. The price is read from the database and the order is stored transactionally.",
  schema: z.object({
    productId: z.string().min(1),
    quantity: z.number().int().min(1).max(99),
    customerName: z.string().trim().min(2).max(100),
    phone: z.string().trim().transform((v) => v.replace(/[\s\-()]/g, "")).pipe(z.string().regex(/^\+?[0-9]{10,15}$/)),
    city: z.string().trim().min(2).max(80),
    address: z.string().trim().min(10).max(500),
    email: z.union([z.string().trim().email().max(254), z.literal("")]).default(""),
    giftBox: z.boolean().default(false),
  }),
  requiresAuth: false,
  run: async ({ productId, quantity, customerName, phone, city, address, email, giftBox }) => {
    const db = getDb();
    return db.transaction(async (tx) => {
      const [product] = await tx.select().from(schema.products).where(eq(schema.products.id, productId)).limit(1);
      if (!product) fail("This product is no longer available.", { statusCode: 404 });
      let total = product.price * quantity;
      try {
        const details = JSON.parse(product.description ?? "{}");
        const configured = details?.version === 1 && details?.bundleOffers?.enabled ? details.bundleOffers.prices?.[quantity] : null;
        if (configured !== null && configured !== undefined) {
          const bundleTotal = Number(configured);
          if (!Number.isFinite(bundleTotal) || bundleTotal <= 0 || bundleTotal > product.price * quantity) fail("The selected bundle price is invalid.", { statusCode: 400 });
          total = Math.round(bundleTotal);
        }
      } catch (error) { if (error instanceof Error && error.message.includes("selected bundle")) throw error; }
      const itemSubtotal = total;
      const deliveryFee = itemSubtotal >= 2500 ? 0 : 200;
      const giftBoxFee = giftBox ? 199 : 0;
      total = itemSubtotal + deliveryFee + giftBoxFee;
      const orderId = crypto.randomUUID();
      await tx.insert(schema.orders).values({
        id: orderId, ownerEmail: null, customerName, phone, city, address, email,
        giftBox: giftBoxFee, deliveryFee, total, paymentMethod: "cod", status: "pending",
      });
      await tx.insert(schema.orderItems).values({
        id: crypto.randomUUID(), orderId, productId: product.id,
        name: product.name, unitPrice: itemSubtotal / quantity, quantity,
      });
      return { orderId, total, status: "pending", paymentMethod: "cod" };
    });
  },
});
