import { fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";

export function assertStoreAdmin() {
  const email = getRequestUserEmail()?.trim().toLowerCase();
  if (!email) fail("Sign in to manage products.", { statusCode: 401 });

  const adminEmailConfig = process.env.STORE_ADMIN_EMAILS ?? ""; // guard:allow-env-credential — server-side product admin allowlist, not a user credential
  const allowedEmails = adminEmailConfig
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  const isPreviewAdmin = process.env.NODE_ENV === "development" && email === "dev@local.test";
  if (!isPreviewAdmin && !allowedEmails.includes(email)) {
    fail("This signed-in account is not authorized. Sign out and sign in with the store administrator account.", { statusCode: 403 });
  }

  return email;
}
