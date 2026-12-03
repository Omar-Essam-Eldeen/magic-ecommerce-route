"use server";

/**
 * All Server Actions for FreshCart.
 *
 * Conventions for Workers B/C:
 * - State actions have signature (prevState, formData) and return
 *   ActionState { error?, success?, fieldErrors? } for useActionState.
 *   Define your initial state locally (e.g. `const initial: ActionState = {}`)
 *   — "use server" files may only export async functions.
 * - Simple actions take bound ids: <form action={toggleWishlistAction.bind(null, id)}>.
 *   Extra FormData args from the form are ignored.
 * - updateCartAction accepts EITHER (productId, count: number) from a client
 *   island OR (productId, formData) via .bind with a `count` field in the form.
 * - addToCartAction reads form fields: productId, count? (default 1),
 *   redirect? (internal path, e.g. "/checkout" for Buy Now).
 * - Auth forms: login (email, password, callbackUrl?), signup
 *   (name, email, password, rePassword, phone), forgot (email),
 *   verify code (email hidden, resetCode), reset (email hidden,
 *   newPassword, rePassword?). Forgot/verify/reset redirect between
 *   /forget-password?step=verify|reset and finally /login?msg=password-reset.
 * - Checkout forms: addressId (saved address) OR name/details/phone/city
 *   (+ optional postalCode).
 * - Feedback: actions revalidate affected paths; where a toast helps they
 *   redirect with ?msg=<slug> which FlashToast turns into a toast.
 */

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import * as api from "@/lib/server-api";
import {
  addressSchema,
  changePasswordSchema,
  checkoutSchema,
  contactSchema,
  couponSchema,
  forgotSchema,
  loginSchema,
  newsletterSchema,
  parseForm,
  productIdSchema,
  profileSchema,
  qtySchema,
  resetCodeSchema,
  resetPasswordSchema,
  reviewSchema,
  signupSchema,
  updateAddressSchema,
  updateReviewSchema,
} from "@/lib/schemas";
import {
  COMPARE_COOKIE,
  COMPARE_MAX,
  GUEST_CART_COOKIE,
  GUEST_WISHLIST_COOKIE,
  TOKEN_COOKIE,
  USER_COOKIE,
  authCookieOptions,
  decodeJwtUserId,
  getCompareIds,
  getGuestCart,
  getGuestWishlist,
  getSession,
  guestCookieOptions,
} from "@/lib/session";
import { errorMessage } from "@/lib/format";
import type {
  ActionState,
  AuthResponse,
  GuestCartItem,
  SessionUser,
  ShippingAddress,
} from "@/lib/types";

// ---------------------------------------------------------------------------
// Helpers (not exported — "use server" files export async functions only)
// ---------------------------------------------------------------------------

function safeInternalPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

async function setAuthCookies(auth: AuthResponse): Promise<void> {
  const store = await cookies();
  const user: SessionUser = {
    id: decodeJwtUserId(auth.token) ?? auth.user._id ?? "",
    name: auth.user.name,
    email: auth.user.email,
    role: auth.user.role,
  };
  store.set(TOKEN_COOKIE, auth.token, authCookieOptions());
  store.set(USER_COOKIE, JSON.stringify(user), authCookieOptions());
}

async function setGuestCart(items: GuestCartItem[]): Promise<void> {
  const store = await cookies();
  store.set(GUEST_CART_COOKIE, JSON.stringify(items), guestCookieOptions());
}

async function setGuestWishlist(ids: string[]): Promise<void> {
  const store = await cookies();
  store.set(GUEST_WISHLIST_COOKIE, JSON.stringify(ids), guestCookieOptions());
}

/** Merge guest cart/wishlist into the account after login/signup. Never throws. */
async function mergeGuestData(token: string): Promise<void> {
  try {
    const guestCart = await getGuestCart();
    for (const item of guestCart) {
      try {
        const res = await api.addToCart(token, item.productId);
        if (item.count > 1) {
          const line = res.data.products.find(
            (p) => p.product._id === item.productId,
          );
          const target = (line?.count ?? 1) + (item.count - 1);
          await api.updateCartCount(token, item.productId, target);
        }
      } catch {
        // Skip items that fail (e.g. product removed) — login must not fail.
      }
    }
    const guestWishlist = await getGuestWishlist();
    for (const productId of guestWishlist) {
      try {
        await api.addWishlist(token, productId);
      } catch {
        // Already wishlisted or product gone — ignore.
      }
    }
    const store = await cookies();
    store.delete(GUEST_CART_COOKIE);
    store.delete(GUEST_WISHLIST_COOKIE);
  } catch {
    // Merge is best-effort only.
  }
}

function revalidateChrome(): void {
  revalidatePath("/", "layout");
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(loginSchema, formData);
  if (!parsed.data) return parsed.state;

  let auth: AuthResponse;
  try {
    auth = await api.signin(parsed.data);
  } catch (err) {
    return { error: errorMessage(err, "Login failed. Please try again.") };
  }

  await setAuthCookies(auth);
  await mergeGuestData(auth.token);
  revalidateChrome();

  const callbackUrl = safeInternalPath(formData.get("callbackUrl"));
  redirect(callbackUrl ?? "/");
}

export async function signupAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(signupSchema, formData);
  if (!parsed.data) return parsed.state;

  let auth: AuthResponse;
  try {
    auth = await api.signup(parsed.data);
  } catch (err) {
    return { error: errorMessage(err, "Sign up failed. Please try again.") };
  }

  await setAuthCookies(auth);
  await mergeGuestData(auth.token);
  revalidateChrome();

  const callbackUrl = safeInternalPath(formData.get("callbackUrl"));
  redirect(callbackUrl ?? "/");
}

export async function logoutAction(): Promise<void> {
  const store = await cookies();
  store.delete(TOKEN_COOKIE);
  store.delete(USER_COOKIE);
  revalidateChrome();
  redirect("/?msg=logged-out");
}

export async function forgotAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(forgotSchema, formData);
  if (!parsed.data) return parsed.state;

  try {
    await api.forgotPasswords(parsed.data.email);
  } catch (err) {
    return { error: errorMessage(err, "Could not send the reset code.") };
  }

  redirect(
    `/forget-password?step=verify&email=${encodeURIComponent(parsed.data.email)}`,
  );
}

export async function verifyCodeAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(resetCodeSchema, formData);
  if (!parsed.data) return parsed.state;

  try {
    await api.verifyResetCode(parsed.data.resetCode);
  } catch (err) {
    return { error: errorMessage(err, "That code is not valid.") };
  }

  redirect(
    `/forget-password?step=reset&email=${encodeURIComponent(parsed.data.email)}`,
  );
}

export async function resetPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(resetPasswordSchema, formData);
  if (!parsed.data) return parsed.state;

  try {
    await api.resetPassword(parsed.data.email, parsed.data.newPassword);
  } catch (err) {
    return { error: errorMessage(err, "Could not reset your password.") };
  }

  redirect("/login?msg=password-reset");
}

// ---------------------------------------------------------------------------
// Cart
// ---------------------------------------------------------------------------

export async function addToCartAction(formData: FormData): Promise<void> {
  const parsedId = parseForm(productIdSchema, formData);
  if (!parsedId.data) return;
  const { productId } = parsedId.data;

  const countRaw = formData.get("count");
  const count = countRaw ? (parseForm(qtySchema, formData).data?.count ?? 1) : 1;

  const session = await getSession();
  try {
    if (session) {
      const res = await api.addToCart(session.token, productId);
      if (count > 1) {
        const line = res.data.products.find((p) => p.product._id === productId);
        const target = (line?.count ?? 1) + (count - 1);
        await api.updateCartCount(session.token, productId, target);
      }
    } else {
      const items = await getGuestCart();
      const existing = items.find((i) => i.productId === productId);
      if (existing) {
        existing.count += count;
      } else {
        items.push({ productId, count });
      }
      await setGuestCart(items);
    }
  } catch {
    // Simple actions return void; a failed add leaves the cart unchanged.
  }

  revalidatePath("/cart");
  revalidateChrome();

  const target = safeInternalPath(formData.get("redirect"));
  if (target) redirect(target);
}

export async function updateCartAction(
  productId: string,
  countOrFormData: number | FormData,
): Promise<void> {
  let count: number;
  if (typeof countOrFormData === "number") {
    count = countOrFormData;
  } else {
    count = parseForm(qtySchema, countOrFormData).data?.count ?? 1;
  }

  const session = await getSession();
  try {
    if (session) {
      if (count <= 0) {
        await api.removeCartItem(session.token, productId);
      } else {
        await api.updateCartCount(session.token, productId, count);
      }
    } else {
      const items = await getGuestCart();
      if (count <= 0) {
        await setGuestCart(items.filter((i) => i.productId !== productId));
      } else {
        const existing = items.find((i) => i.productId === productId);
        if (existing) existing.count = count;
        else items.push({ productId, count });
        await setGuestCart(items);
      }
    }
  } catch {
    // Leave cart unchanged on failure.
  }

  revalidatePath("/cart");
  revalidateChrome();
}

export async function removeCartItemAction(productId: string): Promise<void> {
  const session = await getSession();
  try {
    if (session) {
      await api.removeCartItem(session.token, productId);
    } else {
      const items = await getGuestCart();
      await setGuestCart(items.filter((i) => i.productId !== productId));
    }
  } catch {
    // Leave cart unchanged on failure.
  }
  revalidatePath("/cart");
  revalidateChrome();
}

export async function clearCartAction(): Promise<void> {
  const session = await getSession();
  try {
    if (session) {
      await api.clearCart(session.token);
    } else {
      const store = await cookies();
      store.delete(GUEST_CART_COOKIE);
    }
  } catch {
    // Leave cart unchanged on failure.
  }
  revalidatePath("/cart");
  revalidateChrome();
}

export async function applyCouponAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(couponSchema, formData);
  if (!parsed.data) return parsed.state;

  const session = await getSession();
  if (!session) {
    return { error: "Please log in to apply a coupon." };
  }

  try {
    await api.applyCoupon(session.token, parsed.data.couponName);
  } catch (err) {
    return { error: errorMessage(err, "That coupon is not valid.") };
  }

  revalidatePath("/cart");
  return { success: "Coupon applied successfully." };
}

// ---------------------------------------------------------------------------
// Wishlist
// ---------------------------------------------------------------------------

export async function toggleWishlistAction(productId: string): Promise<void> {
  const session = await getSession();
  try {
    if (session) {
      const current = await api.getWishlist(session.token);
      const inWishlist = current.some((p) => p._id === productId);
      if (inWishlist) {
        await api.removeWishlist(session.token, productId);
      } else {
        await api.addWishlist(session.token, productId);
      }
    } else {
      const ids = await getGuestWishlist();
      const next = ids.includes(productId)
        ? ids.filter((id) => id !== productId)
        : [...ids, productId];
      await setGuestWishlist(next);
    }
  } catch {
    // Leave wishlist unchanged on failure.
  }
  revalidatePath("/wishlist");
  revalidateChrome();
}

export async function removeWishlistAction(productId: string): Promise<void> {
  const session = await getSession();
  try {
    if (session) {
      await api.removeWishlist(session.token, productId);
    } else {
      const ids = await getGuestWishlist();
      await setGuestWishlist(ids.filter((id) => id !== productId));
    }
  } catch {
    // Leave wishlist unchanged on failure.
  }
  revalidatePath("/wishlist");
  revalidateChrome();
}

// ---------------------------------------------------------------------------
// Addresses
// ---------------------------------------------------------------------------

export async function addAddressAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(addressSchema, formData);
  if (!parsed.data) return parsed.state;

  const session = await getSession();
  if (!session) return { error: "Please log in first." };

  try {
    await api.addAddress(session.token, parsed.data);
  } catch (err) {
    return { error: errorMessage(err, "Could not save the address.") };
  }

  revalidatePath("/profile");
  revalidatePath("/checkout");
  return { success: "Address saved." };
}

export async function updateAddressAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(updateAddressSchema, formData);
  if (!parsed.data) return parsed.state;

  const session = await getSession();
  if (!session) return { error: "Please log in first." };

  const { id, ...body } = parsed.data;
  try {
    await api.updateAddress(session.token, id, body);
  } catch (err) {
    return { error: errorMessage(err, "Could not update the address.") };
  }

  revalidatePath("/profile");
  revalidatePath("/checkout");
  return { success: "Address updated." };
}

export async function deleteAddressAction(id: string): Promise<void> {
  const session = await getSession();
  if (!session) return;
  try {
    await api.deleteAddress(session.token, id);
  } catch {
    // Leave addresses unchanged on failure.
  }
  revalidatePath("/profile");
  revalidatePath("/checkout");
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

export async function createReviewAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(reviewSchema, formData);
  if (!parsed.data) return parsed.state;

  const session = await getSession();
  if (!session) return { error: "Please log in to write a review." };

  try {
    await api.createReview(session.token, parsed.data.productId, {
      review: parsed.data.review,
      rating: parsed.data.rating,
    });
  } catch (err) {
    return { error: errorMessage(err, "Something went wrong. Please try again.") };
  }

  revalidatePath(`/products/${parsed.data.productId}`);
  return { success: "Thanks! Your review was posted." };
}

export async function updateReviewAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(updateReviewSchema, formData);
  if (!parsed.data) return parsed.state;

  const session = await getSession();
  if (!session) return { error: "Please log in first." };

  try {
    await api.updateReview(session.token, parsed.data.id, {
      review: parsed.data.review,
      rating: parsed.data.rating,
    });
  } catch (err) {
    return { error: errorMessage(err, "Something went wrong. Please try again.") };
  }

  const productId = formData.get("productId");
  if (typeof productId === "string" && productId) {
    revalidatePath(`/products/${productId}`);
  }
  return { success: "Review updated." };
}

export async function deleteReviewAction(id: string): Promise<void> {
  const session = await getSession();
  if (!session) return;
  try {
    await api.deleteReview(session.token, id);
  } catch {
    // Leave reviews unchanged on failure.
  }
  revalidatePath("/products", "layout");
}

// ---------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------

async function resolveShippingAddress(
  token: string,
  data: {
    addressId?: string;
    details?: string;
    phone?: string;
    city?: string;
    postalCode?: string;
  },
): Promise<ShippingAddress> {
  if (data.addressId) {
    const res = await api.getAddress(token, data.addressId);
    return {
      details: res.data.details,
      phone: res.data.phone,
      city: res.data.city,
      ...(data.postalCode ? { postalCode: data.postalCode } : {}),
    };
  }
  return {
    details: data.details ?? "",
    phone: data.phone ?? "",
    city: data.city ?? "",
    ...(data.postalCode ? { postalCode: data.postalCode } : {}),
  };
}

/**
 * Best-effort: when checkout used a brand-new address, save it to the
 * account (Profile > Saved Addresses) unless an identical one exists.
 * Never throws — the order must succeed even if this fails.
 */
async function saveCheckoutAddressIfNew(
  token: string,
  data: {
    addressId?: string;
    name?: string;
    details?: string;
    phone?: string;
    city?: string;
  },
): Promise<void> {
  if (data.addressId) return; // Already a saved address.
  const candidate = {
    name: data.name?.trim() || "Home",
    details: data.details?.trim() ?? "",
    phone: data.phone?.trim() ?? "",
    city: data.city?.trim() ?? "",
  };
  const parsed = addressSchema.safeParse(candidate);
  if (!parsed.success) return;

  try {
    const existing = await api.getAddresses(token);
    const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
    const duplicate = existing.some(
      (a) =>
        norm(a.name) === norm(parsed.data.name) &&
        norm(a.details) === norm(parsed.data.details) &&
        norm(a.city) === norm(parsed.data.city) &&
        a.phone.trim() === parsed.data.phone.trim(),
    );
    if (!duplicate) {
      await api.addAddress(token, parsed.data);
    }
  } catch {
    // Best-effort only — checkout already succeeded.
  }
}

export async function checkoutCashAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(checkoutSchema, formData);
  if (!parsed.data) return parsed.state;

  const session = await getSession();
  if (!session) return { error: "Please log in to check out." };

  try {
    const cart = await api.getCart(session.token);
    if (!cart.cartId || cart.data.products.length === 0) {
      return { error: "Your cart is empty." };
    }
    const shippingAddress = await resolveShippingAddress(
      session.token,
      parsed.data,
    );
    await api.createCashOrder(session.token, cart.cartId, shippingAddress);
  } catch (err) {
    return { error: errorMessage(err, "Could not place your order.") };
  }

  await saveCheckoutAddressIfNew(session.token, parsed.data);

  revalidatePath("/cart");
  revalidatePath("/orders");
  revalidatePath("/profile");
  revalidatePath("/checkout");
  revalidateChrome();
  redirect("/checkout/success?msg=order-placed");
}

export async function checkoutCardAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(checkoutSchema, formData);
  if (!parsed.data) return parsed.state;

  const session = await getSession();
  if (!session) return { error: "Please log in to check out." };

  let sessionUrl: string;
  try {
    const cart = await api.getCart(session.token);
    if (!cart.cartId || cart.data.products.length === 0) {
      return { error: "Your cart is empty." };
    }
    const shippingAddress = await resolveShippingAddress(
      session.token,
      parsed.data,
    );
    const hdrs = await headers();
    const origin =
      hdrs.get("origin") ??
      (hdrs.get("host")
        ? `${hdrs.get("x-forwarded-proto") ?? "http"}://${hdrs.get("host")}`
        : (process.env.NEXT_PUBLIC_SITE_URL ??
          "https://magic-ecommerce-route.vercel.app"));
    const res = await api.createCheckoutSession(
      session.token,
      cart.cartId,
      shippingAddress,
      origin,
    );
    sessionUrl = res.session.url;
  } catch (err) {
    return { error: errorMessage(err, "Could not start card payment.") };
  }

  await saveCheckoutAddressIfNew(session.token, parsed.data);
  revalidatePath("/profile");
  revalidatePath("/checkout");

  redirect(sessionUrl);
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

export async function updateProfileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(profileSchema, formData);
  if (!parsed.data) return parsed.state;

  const session = await getSession();
  if (!session) return { error: "Please log in first." };

  try {
    const res = await api.updateMe(session.token, {
      name: parsed.data.name,
      email: parsed.data.email,
      ...(parsed.data.phone ? { phone: parsed.data.phone } : {}),
    });
    const updated: SessionUser = {
      id: session.user.id,
      name: res.user?.name ?? parsed.data.name,
      email: res.user?.email ?? parsed.data.email,
      role: res.user?.role ?? session.user.role,
    };
    const store = await cookies();
    store.set(USER_COOKIE, JSON.stringify(updated), authCookieOptions());
  } catch (err) {
    return { error: errorMessage(err, "Could not update your profile.") };
  }

  revalidatePath("/profile");
  revalidateChrome();
  return { success: "Profile updated." };
}

export async function changePasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(changePasswordSchema, formData);
  if (!parsed.data) return parsed.state;

  const session = await getSession();
  if (!session) return { error: "Please log in first." };

  try {
    const auth = await api.changeMyPassword(session.token, parsed.data);
    // The API issues a fresh token — keep the session alive with it.
    if (auth.token) {
      const store = await cookies();
      store.set(TOKEN_COOKIE, auth.token, authCookieOptions());
    }
  } catch (err) {
    return { error: errorMessage(err, "Could not change your password.") };
  }

  return { success: "Password changed successfully." };
}

// ---------------------------------------------------------------------------
// Compare
// ---------------------------------------------------------------------------

export async function toggleCompareAction(productId: string): Promise<void> {
  const ids = await getCompareIds();
  const store = await cookies();
  if (ids.includes(productId)) {
    store.set(
      COMPARE_COOKIE,
      JSON.stringify(ids.filter((id) => id !== productId)),
      guestCookieOptions(),
    );
  } else if (ids.length < COMPARE_MAX) {
    store.set(
      COMPARE_COOKIE,
      JSON.stringify([...ids, productId]),
      guestCookieOptions(),
    );
  }
  // If the list is full (4), adding is a silent no-op.
  revalidatePath("/compare");
  revalidateChrome();
}

export async function clearCompareAction(): Promise<void> {
  const store = await cookies();
  store.delete(COMPARE_COOKIE);
  revalidatePath("/compare");
  revalidateChrome();
}

// ---------------------------------------------------------------------------
// Contact / newsletter (no backend endpoint — validate + success state)
// ---------------------------------------------------------------------------

export async function contactAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(contactSchema, formData);
  if (!parsed.data) return parsed.state;
  return { success: "Thanks! Your message was sent. We will reply soon." };
}

export async function newsletterAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseForm(newsletterSchema, formData);
  if (!parsed.data) return parsed.state;
  return { success: "You are subscribed. Welcome to FreshCart!" };
}
