import { headers } from "next/headers";

/**
 * Get the absolute base URL from the incoming request headers.
 * Works correctly on both local dev (localhost) and production (Vercel).
 * Use this in API routes instead of process.env.NEXT_PUBLIC_APP_URL.
 */
export function getBaseUrl(): string {
  const headersList = headers();
  const host = headersList.get("host") || "localhost:3000";
  const protocol =
    headersList.get("x-forwarded-proto") ||
    (host.includes("localhost") ? "http" : "https");
  return `${protocol}://${host}`;
}
