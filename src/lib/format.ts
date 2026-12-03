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

export function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

/** Back-compat alias (old axios-era name). */
export const apiErrorMessage = errorMessage;
