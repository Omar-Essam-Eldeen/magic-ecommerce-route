/** Pure, server-safe formatting helpers (English only). */

export function formatEGP(n: number): string {
  const num = new Intl.NumberFormat("en-EG", {
    maximumFractionDigits: 0,
  }).format(n);
  return `${num} EGP`;
}

export function discountPercent(price: number, after?: number): number | null {
  if (!after || after >= price || price <= 0) return null;
  return Math.round(((price - after) / price) * 100);
}

export function finalPrice(p: { price: number; priceAfterDiscount?: number }): number {
  return p.priceAfterDiscount ?? p.price;
}

/** "4.5" style rating label, one decimal. */
export function formatRating(rating: number): string {
  if (!Number.isFinite(rating) || rating <= 0) return "0.0";
  return rating.toFixed(1);
}

/**
 * Star fill breakdown for a 0–5 rating:
 * full stars, whether a half star shows, and empty stars.
 */
export function starBreakdown(rating: number): {
  full: number;
  half: boolean;
  empty: number;
} {
  const clamped = Math.max(0, Math.min(5, Number.isFinite(rating) ? rating : 0));
  const full = Math.floor(clamped);
  const half = clamped - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return { full, half, empty };
}

/** Bare status words / technical strings that must never reach the UI. */
const GENERIC_MESSAGES = new Set(["fail", "error", "success", "failed", "failure"]);

/** Known API messages → friendly copy shown to shoppers. */
function mapKnownMessage(raw: string): string | null {
  const lower = raw.toLowerCase();
  if (lower.includes("already added review") || lower.includes("already reviewed")) {
    return "You already reviewed this product — edit your review below.";
  }
  if (lower.includes("not logged in") || lower.includes("please login")) {
    return "Please log in first.";
  }
  if (lower.includes("not allowed to perform")) {
    return "You are not allowed to do that.";
  }
  if (lower.includes("coupon is invalid")) {
    return "That coupon is invalid or has expired.";
  }
  if (lower.includes("no cart for this")) {
    return "Your cart is empty.";
  }
  if (lower.includes("incorrect current password")) {
    return "Your current password is incorrect.";
  }
  if (lower.includes("already exists") || lower.includes("already registered")) {
    return "An account with this email already exists.";
  }
  if (lower.includes("no user") && lower.includes("email")) {
    return "No account was found with that email address.";
  }
  return null;
}

function isGenericMessage(raw: string): boolean {
  const lower = raw.trim().toLowerCase();
  return (
    GENERIC_MESSAGES.has(lower) ||
    lower.startsWith("request failed") ||
    lower.startsWith("failed to fetch") ||
    lower.startsWith("fetch failed")
  );
}

/**
 * Turn any thrown error into a user-safe message: known API messages are
 * mapped to friendly copy, bare generics ("fail", "error", status dumps)
 * fall back, and other human-readable API sentences pass through.
 */
export function errorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  const raw = err instanceof Error ? err.message.trim() : "";
  if (!raw) return fallback;
  const mapped = mapKnownMessage(raw);
  if (mapped) return mapped;
  if (isGenericMessage(raw)) return fallback;
  return raw;
}

/** Back-compat alias (old axios-era name). */
export const apiErrorMessage = errorMessage;
