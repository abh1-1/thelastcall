import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Organizer auth for /admin.
 *
 * One shared password in `ADMIN_PASSWORD` (an environment variable — on
 * Freebuff Sites that is Sites → Secrets, on Vercel/Netlify the dashboard env).
 * A successful login sets an HttpOnly cookie holding an HMAC of a fixed string
 * keyed by the password, so sessions die when the password is rotated and the
 * password itself is never stored in the browser.
 */

export const ADMIN_COOKIE = "tlc_admin";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 12; // 12 hours

const SESSION_PAYLOAD = "tlc-admin-session-v1";

function adminPassword() {
  return process.env.ADMIN_PASSWORD ?? "";
}

export function adminConfigured() {
  return adminPassword().length > 0;
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export function verifyPassword(input: string) {
  const expected = adminPassword();
  if (!expected) return false;
  return safeEqual(input, expected);
}

export function sessionToken() {
  const password = adminPassword();
  if (!password) return "";
  return createHmac("sha256", password).update(SESSION_PAYLOAD).digest("hex");
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const store = await cookies();
  const value = store.get(ADMIN_COOKIE)?.value;
  if (!value) return false;
  return safeEqual(value, sessionToken());
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
  };
}
