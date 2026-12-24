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
  }),
  requiresAuth: false,
  run: async ({ productId, quantity, customerName, phone, city, address }) => {
    const db = getDb();
    return db.transaction(async (tx) => {
      const [product] = await tx.select().from(schema.products).where(eq(schema.products.id, productId)).limit(1);
      if (!product) fail("This product is no longer available.", { statusCode: 404 });
      let total = product.price * quantity;\n      try {\n        const details = JSON.parse(product.description ?? "{}");\n        const configured = details?.version === 1 && details?.bundleOffers?.enabled ? details.bundleOffers.prices?.[quantity] : null;\n        if (configured !== null && configured !== undefined) {\n          const bundleTotal = Number(configured);\n          if (!Number.isFinite(bundleTotal) || bundleTotal <= 0 || bundleTotal > product.price * quantity) fail("The selected bundle price is invalid.", { statusCode: 400 });\n          total = Math.round(bundleTotal);\n        }\n      } catch (error) { if (error instanceof Error && error.message.includes("selected bundle")) throw error; }
      const orderId = crypto.randomUUID();
      await tx.insert(schema.orders).values({
        id: orderId, ownerEmail: null, customerName, phone, city, address,
        total, paymentMethod: "cod", status: "pending",
      });
      await tx.insert(schema.orderItems).values({
        id: crypto.randomUUID(), orderId, productId: product.id,
        name: product.name, unitPrice: total / quantity, quantity,
      });
      return { orderId, total, status: "pending", paymentMethod: "cod" };
    });
  },
});
