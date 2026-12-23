import { defineAction, fail } from "@agent-native/core/action";
import { uploadFile } from "@agent-native/core/file-upload";
import { z } from "zod";

import { assertStoreAdmin } from "../server/store-admin.js";

const imageSchema = z.object({
  data: z
    .string()
    .max(7_000_000)
    .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
  filename: z.string().trim().min(1).max(120),
});

export default defineAction({
  description: "Upload a product image for the authorized store administrator.",
  schema: imageSchema,
  run: async ({ data, filename }) => {
    const ownerEmail = assertStoreAdmin();
    const metadataEnd = data.indexOf(";");
    const mimeType = data.slice("data:".length, metadataEnd);
    const encoded = data.slice(data.indexOf(",") + 1);
    const bytes = new Uint8Array(Buffer.from(encoded, "base64"));
    if (bytes.byteLength > 5_000_000) {
      fail("Product images must be 5 MB or smaller.", { statusCode: 400 });
    }

    const isPng = mimeType === "image/png" && bytes.subarray(0, 8).join(",") === "137,80,78,71,13,10,26,10";
    const isJpeg = mimeType === "image/jpeg" && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    const isWebp = mimeType === "image/webp" && String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" && String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP";
    if (!isPng && !isJpeg && !isWebp) {
      fail("Choose a valid PNG, JPEG, or WebP image.", { statusCode: 400 });
    }

    const extension = mimeType === "image/jpeg" ? "jpg" : mimeType.slice("image/".length);
    const safeName = filename
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "product-image";
    const result = await uploadFile({
      data: bytes,
      filename: `${safeName}.${extension}`,
      mimeType,
      ownerEmail,
      stableUrl: true,
      recordAsset: true,
    });
    if (!result) {
      fail("Image storage is not configured. Connect file storage in project settings and try again.", { statusCode: 503 });
    }
    return { url: result.url };
  },
});
