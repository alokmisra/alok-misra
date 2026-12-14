import { createHash, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  verifySessionToken,
} from "./session";

/** True when both admin env vars are present, i.e. login can work at all. */
export function isAdminConfigured(): boolean {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return Boolean(process.env.ADMIN_PASSWORD) && Boolean(secret && secret.length >= 32);
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/**
 * Guard for every admin page and server action. Server actions are public
 * POST endpoints, so this check must run inside each one, not only in proxy.ts.
 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAuthenticated())) redirect("/admin/login");
}

// ── Login rate limiting ──────────────────────────────────────────────────────
// In-memory, per server instance. On serverless this resets on cold starts,
// so it slows down guessing rather than fully preventing it; a long random
// password is the real protection.
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; resetAt: number }>();

async function clientKey(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

function passwordMatches(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  // Hash both sides so lengths match and comparison is constant-time.
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return expected.length > 0 && timingSafeEqual(a, b);
}

export type LoginResult = { ok: true } | { ok: false; error: string };

export async function attemptLogin(password: string): Promise<LoginResult> {
  if (!isAdminConfigured()) {
    return { ok: false, error: "Admin login is not configured on the server yet." };
  }

  const key = await clientKey();
  const now = Date.now();
  const entry = attempts.get(key);
  if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
    const minutes = Math.ceil((entry.resetAt - now) / 60000);
    return { ok: false, error: `Too many attempts. Try again in ${minutes} minute(s).` };
  }

  if (!passwordMatches(password)) {
    const next = entry && entry.resetAt > now ? entry : { count: 0, resetAt: now + WINDOW_MS };
    next.count += 1;
    attempts.set(key, next);
    await new Promise((r) => setTimeout(r, 600)); // slow down brute force
    return { ok: false, error: "Incorrect password." };
  }

  attempts.delete(key);
  const store = await cookies();
  store.set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return { ok: true };
}

export async function logout(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
