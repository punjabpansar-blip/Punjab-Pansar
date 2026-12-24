import { z } from "zod";

const productCategories = [
  "Herbs & Seeds",
  "Seeds",
  "Herbal Tea",
  "Dates",
  "Honey",
  "Berries",
  "Dry Fruits",
  "Oils",
  "Wellness",
  "Supplements",
  "Capsules",
  "Hair Care",
  "Brows",
] as const;

export const productInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  category: z.enum(productCategories),
  price: z.number().int().min(1).max(100_000_000),
  originalPrice: z.number().int().min(1).max(100_000_000).nullable(),
  image: z
    .string()
    .trim()
    .url()
    .max(2048)
    .refine((value) => ["http:", "https:"].includes(new URL(value).protocol)),
  badge: z.string().trim().max(40).nullable(),
  description: z.string().trim().max(16000),
});
