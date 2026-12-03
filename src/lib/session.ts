/**
 * Server-only session/cookie readers. NEVER import from a Client Component.
 * Cookies are SET only inside Server Actions (src/app/actions.ts) — this
 * module only reads them and exposes the shared names/options.
 */

import { cookies } from "next/headers";
import type { GuestCartItem, SessionUser } from "./types";

export const TOKEN_COOKIE = "fc_token";
export const USER_COOKIE = "fc_user";
export const GUEST_CART_COOKIE = "fc_guest_cart";
export const GUEST_WISHLIST_COOKIE = "fc_guest_wishlist";
export const COMPARE_COOKIE = "fc_compare";

export const COMPARE_MAX = 4;

const DAY = 60 * 60 * 24;

export function authCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 90 * DAY,
  };
}

export function guestCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 30 * DAY,
  };
}

/** Decode the user id from a JWT payload without verifying (display only). */
export function decodeJwtUserId(token: string): string | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const json = Buffer.from(
      payload.replace(/-/g, "+").replace(/_/g, "/"),
      "base64",
    ).toString("utf8");
    const parsed = JSON.parse(json) as { id?: string };
    return parsed.id ?? null;
  } catch {
    return null;
  }
}

export interface Session {
  token: string;
  user: SessionUser;
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(TOKEN_COOKIE)?.value;
  if (!token) return null;

  const rawUser = store.get(USER_COOKIE)?.value;
  if (rawUser) {
    try {
      const user = JSON.parse(rawUser) as SessionUser;
      if (user && typeof user.id === "string") return { token, user };
    } catch {
      // fall through to the JWT-derived fallback below
    }
  }

  // Token exists but the user cookie is missing/corrupt — derive a minimal
  // user from the JWT so the header/orders still work.
  const id = decodeJwtUserId(token);
  if (!id) return null;
  return { token, user: { id, name: "", email: "", role: "user" } };
}

function parseJsonCookie<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getGuestCart(): Promise<GuestCartItem[]> {
  const store = await cookies();
  const items = parseJsonCookie<unknown>(store.get(GUEST_CART_COOKIE)?.value, []);
  if (!Array.isArray(items)) return [];
  return items.filter(
    (i): i is GuestCartItem =>
      typeof i === "object" &&
      i !== null &&
      typeof (i as GuestCartItem).productId === "string" &&
      typeof (i as GuestCartItem).count === "number",
  );
}

export async function getGuestWishlist(): Promise<string[]> {
  const store = await cookies();
  const ids = parseJsonCookie<unknown>(store.get(GUEST_WISHLIST_COOKIE)?.value, []);
  if (!Array.isArray(ids)) return [];
  return ids.filter((i): i is string => typeof i === "string");
}

export async function getCompareIds(): Promise<string[]> {
  const store = await cookies();
  const ids = parseJsonCookie<unknown>(store.get(COMPARE_COOKIE)?.value, []);
  if (!Array.isArray(ids)) return [];
  return ids.filter((i): i is string => typeof i === "string").slice(0, COMPARE_MAX);
}
