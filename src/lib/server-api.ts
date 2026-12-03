/**
 * Server-only fetch layer for the Route E-commerce API.
 * NEVER import this from a Client Component — it is used by Server
 * Components and Server Actions only (the `server-only` package is not
 * installed, so this rule is enforced by convention + code review).
 *
 * Public GETs are cached with `next: { revalidate: 300 }`.
 * Authenticated calls use `cache: "no-store"` and send the JWT in the
 * `token` header (the API's convention, verified live 2026-12-02).
 */

import type {
  Address,
  AddressListResponse,
  AddressResponse,
  AuthResponse,
  Brand,
  CartResponse,
  Category,
  CheckoutSessionResponse,
  ListResponse,
  Order,
  OrderResponse,
  Paginated,
  Product,
  Review,
  ShippingAddress,
  SubCategory,
  User,
  WishlistResponse,
} from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? "https://ecommerce.routemisr.com/api/v1";

const REVALIDATE_SECONDS = 300;

interface ApiErrorBody {
  message?: string;
  errors?: { msg?: string } | Array<{ msg?: string }>;
  statusMsg?: string;
}

/** Bare status words the API sometimes puts in `message` — never user-facing. */
const GENERIC_API_WORDS = new Set(["fail", "error", "success", "failed", "failure"]);

function meaningful(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || GENERIC_API_WORDS.has(trimmed.toLowerCase())) return null;
  return trimmed;
}

function extractMessage(body: unknown, status: number): string {
  const b = (body ?? {}) as ApiErrorBody;
  // The Route API puts the real reason in `errors.msg` while `message` is
  // often just "fail" (e.g. duplicate review) — check the specific reason
  // first and never surface a bare generic word.
  const fromErrors = Array.isArray(b.errors)
    ? meaningful(b.errors[0]?.msg)
    : meaningful(b.errors?.msg);
  if (fromErrors) return fromErrors;
  const fromMessage = meaningful(b.message);
  if (fromMessage) return fromMessage;
  const fromStatus = meaningful(b.statusMsg);
  if (fromStatus) return fromStatus;
  return `Request failed with status ${status}`;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(extractMessage(body, res.status));
  }
  return body as T;
}

function publicGet<T>(path: string): Promise<T> {
  return request<T>(path, { next: { revalidate: REVALIDATE_SECONDS } });
}

function authed<T>(
  token: string,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  return request<T>(path, {
    ...init,
    cache: "no-store",
    headers: { ...(init.headers ?? {}), token },
  });
}

function jsonBody(data: unknown): RequestInit {
  return { body: JSON.stringify(data) };
}

// ---------------------------------------------------------------------------
// Catalog (public)
// ---------------------------------------------------------------------------

export interface GetProductsParams {
  page?: number;
  limit?: number;
  sort?: string;
  category?: string;
  brand?: string;
  subcategory?: string;
  priceGte?: number;
  priceLte?: number;
  ratingGte?: number;
  keyword?: string;
}

function buildProductQuery(p: GetProductsParams, overrides: Partial<GetProductsParams> = {}): string {
  const merged = { ...p, ...overrides };
  const sp = new URLSearchParams();
  if (merged.page) sp.set("page", String(merged.page));
  if (merged.limit) sp.set("limit", String(merged.limit));
  if (merged.sort) sp.set("sort", merged.sort);
  if (merged.category) sp.set("category[in]", merged.category);
  if (merged.brand) sp.set("brand", merged.brand);
  if (merged.subcategory) sp.set("subcategory", merged.subcategory);
  if (merged.priceGte !== undefined) sp.set("price[gte]", String(merged.priceGte));
  if (merged.priceLte !== undefined) sp.set("price[lte]", String(merged.priceLte));
  if (merged.ratingGte !== undefined) sp.set("ratingsAverage[gte]", String(merged.ratingGte));
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export async function getProducts(
  params: GetProductsParams = {},
): Promise<Paginated<Product>> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 40;

  // The API keyword param is unreliable — fetch a wide filtered set and
  // match titles server-side, then paginate in memory.
  if (params.keyword) {
    const wide = await publicGet<ListResponse<Product>>(
      `/products${buildProductQuery(params, { page: 1, limit: 100 })}`,
    );
    const needle = params.keyword.trim().toLowerCase();
    const filtered = wide.data.filter((p) =>
      p.title.toLowerCase().includes(needle),
    );
    const numberOfPages = Math.max(1, Math.ceil(filtered.length / limit));
    const start = (page - 1) * limit;
    return {
      results: filtered.length,
      metadata: {
        currentPage: page,
        numberOfPages,
        limit,
        ...(page < numberOfPages ? { nextPage: page + 1 } : {}),
      },
      data: filtered.slice(start, start + limit),
    };
  }

  return publicGet<ListResponse<Product>>(
    `/products${buildProductQuery(params, { page, limit })}`,
  );
}

export async function getProduct(id: string): Promise<Product> {
  const res = await publicGet<{ data: Product }>(`/products/${id}`);
  return res.data;
}

export async function getCategories(
  params?: { limit?: number; page?: number; keyword?: string },
): Promise<ListResponse<Category>> {
  const sp = new URLSearchParams();
  sp.set("limit", String(params?.limit ?? 100));
  if (params?.page) sp.set("page", String(params.page));
  if (params?.keyword) sp.set("keyword", params.keyword);
  return publicGet<ListResponse<Category>>(`/categories?${sp.toString()}`);
}

export async function getCategory(id: string): Promise<Category> {
  const res = await publicGet<{ data: Category }>(`/categories/${id}`);
  return res.data;
}

export async function getSubCategories(
  params?: { limit?: number; page?: number; keyword?: string },
): Promise<ListResponse<SubCategory>> {
  const sp = new URLSearchParams();
  sp.set("limit", String(params?.limit ?? 100));
  if (params?.page) sp.set("page", String(params.page));
  if (params?.keyword) sp.set("keyword", params.keyword);
  return publicGet<ListResponse<SubCategory>>(`/subcategories?${sp.toString()}`);
}

/**
 * The nested /categories/:id/subcategories endpoint returns ALL
 * subcategories (verified live) — fetch all and filter by `category`.
 */
export async function getSubCategoriesByCategory(
  categoryId: string,
): Promise<SubCategory[]> {
  const all = await getSubCategories({ limit: 100 });
  return all.data.filter((s) => s.category === categoryId);
}

export async function getBrands(
  params?: { limit?: number; page?: number; keyword?: string },
): Promise<ListResponse<Brand>> {
  const sp = new URLSearchParams();
  sp.set("limit", String(params?.limit ?? 100));
  if (params?.page) sp.set("page", String(params.page));
  if (params?.keyword) sp.set("keyword", params.keyword);
  return publicGet<ListResponse<Brand>>(`/brands?${sp.toString()}`);
}

export async function getBrand(id: string): Promise<Brand> {
  const res = await publicGet<{ data: Brand }>(`/brands/${id}`);
  return res.data;
}

// ---------------------------------------------------------------------------
// Reviews (public reads)
// ---------------------------------------------------------------------------

export async function getProductReviews(
  productId: string,
): Promise<ListResponse<Review>> {
  return publicGet<ListResponse<Review>>(
    `/products/${productId}/reviews?limit=100`,
  );
}

export async function getReview(id: string): Promise<Review> {
  const res = await publicGet<{ data: Review }>(`/reviews/${id}`);
  return res.data;
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function signup(body: {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/signup", {
    method: "POST",
    cache: "no-store",
    ...jsonBody(body),
  });
}

export async function signin(body: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/signin", {
    method: "POST",
    cache: "no-store",
    ...jsonBody(body),
  });
}

export async function verifyToken(
  token: string,
): Promise<{ message: string; decoded: { id: string; name: string; role: string } }> {
  return authed(token, "/auth/verifyToken");
}

export async function forgotPasswords(email: string): Promise<{ message: string }> {
  return request("/auth/forgotPasswords", {
    method: "POST",
    cache: "no-store",
    ...jsonBody({ email }),
  });
}

export async function verifyResetCode(
  resetCode: string,
): Promise<{ status: string }> {
  return request("/auth/verifyResetCode", {
    method: "POST",
    cache: "no-store",
    ...jsonBody({ resetCode }),
  });
}

export async function resetPassword(
  email: string,
  newPassword: string,
): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/resetPassword", {
    method: "PUT",
    cache: "no-store",
    ...jsonBody({ email, newPassword }),
  });
}

// ---------------------------------------------------------------------------
// Cart (authenticated)
// ---------------------------------------------------------------------------

export async function getCart(token: string): Promise<CartResponse> {
  return authed<CartResponse>(token, "/cart");
}

export async function addToCart(
  token: string,
  productId: string,
): Promise<CartResponse> {
  return authed<CartResponse>(token, "/cart", {
    method: "POST",
    ...jsonBody({ productId }),
  });
}

export async function updateCartCount(
  token: string,
  productId: string,
  count: number,
): Promise<CartResponse> {
  return authed<CartResponse>(token, `/cart/${productId}`, {
    method: "PUT",
    ...jsonBody({ count }),
  });
}

export async function removeCartItem(
  token: string,
  productId: string,
): Promise<CartResponse> {
  return authed<CartResponse>(token, `/cart/${productId}`, { method: "DELETE" });
}

export async function clearCart(token: string): Promise<{ message: string }> {
  return authed(token, "/cart", { method: "DELETE" });
}

export async function applyCoupon(
  token: string,
  couponName: string,
): Promise<CartResponse> {
  return authed<CartResponse>(token, "/cart/applyCoupon", {
    method: "PUT",
    ...jsonBody({ couponName }),
  });
}

// ---------------------------------------------------------------------------
// Wishlist (authenticated)
// ---------------------------------------------------------------------------

export async function getWishlist(token: string): Promise<Product[]> {
  const res = await authed<WishlistResponse>(token, "/wishlist");
  return res.data ?? [];
}

export async function addWishlist(
  token: string,
  productId: string,
): Promise<{ status: string; message: string; data: string[] }> {
  return authed(token, "/wishlist", {
    method: "POST",
    ...jsonBody({ productId }),
  });
}

export async function removeWishlist(
  token: string,
  productId: string,
): Promise<{ status: string; message: string; data: string[] }> {
  return authed(token, `/wishlist/${productId}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// Addresses (authenticated)
// ---------------------------------------------------------------------------

export async function getAddresses(token: string): Promise<Address[]> {
  const res = await authed<AddressListResponse>(token, "/addresses");
  return res.data ?? [];
}

export async function getAddress(
  token: string,
  id: string,
): Promise<{ status: string; data: Address }> {
  return authed(token, `/addresses/${id}`);
}

export async function addAddress(
  token: string,
  body: Omit<Address, "_id">,
): Promise<AddressResponse> {
  return authed<AddressResponse>(token, "/addresses", {
    method: "POST",
    ...jsonBody(body),
  });
}

/** Works live though undocumented in Postman (verified 2026-12-02). */
export async function updateAddress(
  token: string,
  id: string,
  body: Omit<Address, "_id">,
): Promise<AddressResponse> {
  return authed<AddressResponse>(token, `/addresses/${id}`, {
    method: "PUT",
    ...jsonBody(body),
  });
}

export async function deleteAddress(
  token: string,
  id: string,
): Promise<AddressResponse> {
  return authed<AddressResponse>(token, `/addresses/${id}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// Reviews (authenticated writes)
// ---------------------------------------------------------------------------

export async function createReview(
  token: string,
  productId: string,
  body: { review: string; rating: number },
): Promise<{ data: Review }> {
  return authed(token, `/products/${productId}/reviews`, {
    method: "POST",
    ...jsonBody(body),
  });
}

export async function updateReview(
  token: string,
  id: string,
  body: { review: string; rating: number },
): Promise<{ data: Review }> {
  return authed(token, `/reviews/${id}`, {
    method: "PUT",
    ...jsonBody(body),
  });
}

export async function deleteReview(
  token: string,
  id: string,
): Promise<{ status: string }> {
  return authed(token, `/reviews/${id}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// Orders (authenticated)
// ---------------------------------------------------------------------------

export async function createCashOrder(
  token: string,
  cartId: string,
  shippingAddress: ShippingAddress,
): Promise<OrderResponse> {
  return authed<OrderResponse>(token, `/orders/${cartId}`, {
    method: "POST",
    ...jsonBody({ shippingAddress }),
  });
}

export async function createCheckoutSession(
  token: string,
  cartId: string,
  shippingAddress: ShippingAddress,
  origin: string,
): Promise<CheckoutSessionResponse> {
  return authed<CheckoutSessionResponse>(
    token,
    `/orders/checkout-session/${cartId}?url=${encodeURIComponent(origin)}`,
    { method: "POST", ...jsonBody({ shippingAddress }) },
  );
}

export async function getUserOrders(
  token: string,
  userId: string,
): Promise<Order[]> {
  return authed<Order[]>(token, `/orders/user/${userId}`);
}

export async function getOrder(token: string, id: string): Promise<Order> {
  const res = await authed<{ data: Order }>(token, `/orders/${id}`);
  return res.data;
}

// ---------------------------------------------------------------------------
// Profile (authenticated)
// ---------------------------------------------------------------------------

export async function updateMe(
  token: string,
  body: { name?: string; email?: string; phone?: string },
): Promise<{ message: string; user: User }> {
  return authed(token, "/users/updateMe", {
    method: "PUT",
    ...jsonBody(body),
  });
}

export async function changeMyPassword(
  token: string,
  body: { currentPassword: string; password: string; rePassword: string },
): Promise<AuthResponse> {
  return authed<AuthResponse>(token, "/users/changeMyPassword", {
    method: "PUT",
    ...jsonBody(body),
  });
}
