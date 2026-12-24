import { registerFileUploadProvider } from "@agent-native/core/file-upload";
import { defineNitroPlugin } from "@agent-native/core/server";

const BLOB_API_URL = "https://blob.vercel-storage.com/";
const BLOB_STORE_ID = "store_IjVmbwsyVLsGNnCu";

export default defineNitroPlugin(() => {
  registerFileUploadProvider({
    id: "punjab-pansar-vercel-blob",
    name: "Punjab Pansar Vercel Blob",
    // guard:allow-no-env-credentials — this is a deployment-scoped Vercel Blob storage token, not a per-user credential.\n    isConfigured: () => Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    upload: async ({ data, filename, mimeType }) => {
      // guard:allow-no-env-credentials — this is a deployment-scoped Vercel Blob storage token, not a per-user credential.\n      const token = process.env.BLOB_READ_WRITE_TOKEN;
      if (!token) {
        throw new Error("Vercel Blob storage is not configured for this deployment.");
      }

      const safeFilename = (filename || "product-image")
        .replace(/[^a-zA-Z0-9._-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(-100) || "product-image";
      const pathname = `products/${Date.now()}-${safeFilename}`;
      const endpoint = new URL(BLOB_API_URL);
      endpoint.searchParams.set("pathname", pathname);

      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          authorization: `Bearer ${token}`,
          "x-api-version": "13",
          "x-vercel-blob-access": "public",
          "x-vercel-blob-store-id": BLOB_STORE_ID,
          "x-content-type": mimeType || "application/octet-stream",
          "x-add-random-suffix": "1",
          "x-api-blob-request-id": `${BLOB_STORE_ID}:${Date.now()}:${Math.random().toString(16).slice(2)}`,
          "x-api-blob-request-attempt": "1",
        },
        body: Buffer.from(data),
      });

      const result = await response.json().catch(() => null) as { url?: string; error?: string; message?: string } | null;
      if (!response.ok || !result?.url) {
        const detail = result?.error || result?.message || `HTTP ${response.status}`;
        throw new Error(`Vercel Blob upload failed: ${detail}`);
      }

      return { url: result.url, provider: "punjab-pansar-vercel-blob" };
    },
  });
});
