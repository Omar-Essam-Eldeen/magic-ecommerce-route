// Server-only helpers for catalog pages (Worker B). Never import from client components.
import { getWishlist } from "@/lib/server-api";
import { getCompareIds, getGuestWishlist, getSession } from "@/lib/session";
import type { Product } from "@/lib/types";

export interface SessionUser {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role?: string;
  phone?: string;
}

export function userIdOf(user: SessionUser | null | undefined): string | undefined {
  return user?.id ?? user?._id;
}

type AnyRecord = Record<string, unknown>;

/** Normalize a list response: {data,metadata,results} | {items,...} | array */
export function unwrapList<T>(res: unknown): { items: T[]; currentPage: number; totalPages: number; total: number } {
  if (Array.isArray(res)) return { items: res as T[], currentPage: 1, totalPages: 1, total: res.length };
  const r = (res ?? {}) as AnyRecord;
  const items = (Array.isArray(r.data) ? r.data : Array.isArray(r.items) ? r.items : Array.isArray(r.products) ? r.products : []) as T[];
  const meta = (r.metadata ?? {}) as AnyRecord;
  const currentPage = Number(meta.currentPage ?? r.currentPage ?? r.page ?? 1) || 1;
  const totalPages = Number(meta.numberOfPages ?? r.numberOfPages ?? r.totalPages ?? 1) || 1;
  const total = Number(r.results ?? r.total ?? items.length) || items.length;
  return { items, currentPage, totalPages, total };
}

/** Normalize a single-item response: T | {data: T} */
export function unwrapOne<T>(res: unknown): T | null {
  if (!res) return null;
  const r = res as AnyRecord;
  if (r.data && typeof r.data === "object" && !Array.isArray(r.data)) return r.data as T;
  return res as T;
}

/** Normalize an array response: T[] | {data: T[]} | ListResponse<T> */
export function unwrapArray<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  const r = (res ?? {}) as AnyRecord;
  if (Array.isArray(r.data)) return r.data as T[];
  if (Array.isArray(r.items)) return r.items as T[];
  return [];
}

export async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

export async function getWishlistIdSet(): Promise<Set<string>> {
  const session = await safe(() => getSession(), null);
  if (session?.token) {
    const res = await safe(() => getWishlist(session.token), null);
    const items = unwrapArray<Product>(res);
    return new Set(items.map((p) => p._id));
  }
  const guest = await safe(() => getGuestWishlist(), [] as string[]);
  return new Set(guest);
}

export async function getCompareIdSet(): Promise<Set<string>> {
  const ids = await safe(() => getCompareIds(), [] as string[]);
  return new Set(ids);
}

export type SearchParams = Record<string, string | string[] | undefined>;

export function spFirst(sp: SearchParams, key: string): string | undefined {
  const v = sp[key];
  return Array.isArray(v) ? v[0] : v;
}

export function spAll(sp: SearchParams, key: string): string[] {
  const v = sp[key];
  if (Array.isArray(v)) return v;
  return v ? [v] : [];
}

export function spNum(sp: SearchParams, key: string): number | undefined {
  const v = spFirst(sp, key);
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export function buildHref(base: string, sp: SearchParams, overrides: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (k in overrides) continue;
    if (Array.isArray(v)) v.forEach((x) => params.append(k, x));
    else if (v !== undefined && v !== "") params.set(k, v);
  }
  for (const [k, v] of Object.entries(overrides)) {
    if (v !== undefined && v !== "") params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}
