import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { getCart, getProduct } from "@/lib/server-api";
import { getGuestCart, getSession } from "@/lib/session";
import { formatEGP } from "@/lib/format";
import type { CartItem } from "@/lib/types";
import {
  clearCartAction,
  removeCartItemAction,
  updateCartAction,
} from "@/app/actions";
import { CouponForm } from "./coupon-form";
import { ConfirmButton } from "./confirm-button";

export const metadata: Metadata = {
  title: "Shopping Cart | FreshCart",
  description: "Review your FreshCart shopping cart, update quantities, apply a coupon and check out.",
};

interface Line {
  productId: string;
  title: string;
  image: string;
  unitPrice: number;
  count: number;
}

export default async function CartPage() {
  const session = await getSession();
  let lines: Line[] = [];
  let total = 0;
  let totalAfterDiscount: number | undefined;

  if (session) {
    try {
      const res = await getCart(session.token);
      const cart = res.data;
      lines = (cart?.products ?? []).map((item: CartItem) => ({
        productId: item.product._id,
        title: item.product.title,
        image: item.product.imageCover,
        unitPrice: item.price,
        count: item.count,
      }));
      total = cart?.totalCartPrice ?? 0;
      totalAfterDiscount = cart?.totalPriceAfterDiscount;
    } catch {
      lines = [];
    }
  } else {
    const guest = await getGuestCart();
    const resolved = await Promise.all(
      guest.map(async (g) => {
        try {
          const p = await getProduct(g.productId);
          return {
            productId: p._id,
            title: p.title,
            image: p.imageCover,
            unitPrice: p.priceAfterDiscount ?? p.price,
            count: g.count,
          } satisfies Line;
        } catch {
          return null;
        }
      }),
    );
    lines = resolved.filter((l): l is Line => l !== null);
    total = lines.reduce((sum, l) => sum + l.unitPrice * l.count, 0);
  }

  const payable = totalAfterDiscount ?? total;
  const discount = totalAfterDiscount !== undefined ? total - totalAfterDiscount : 0;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="mb-8 flex items-center gap-2 text-3xl font-bold text-slate-900">
        <ShoppingCart className="text-green-600" /> Shopping Cart
      </h1>

      {lines.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="mb-2 text-lg font-semibold text-slate-800">Your cart is empty</p>
          <p className="mb-6 text-slate-500">Add some fresh products and they will show up here.</p>
          <Link href="/products" className="inline-block rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700">
            Continue Shopping
          </Link>
        </section>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <section className="lg:col-span-2" aria-label="Cart items">
            <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {lines.map((line) => (
                <li key={line.productId} className="flex flex-wrap items-center gap-4 p-4">
                  <Link href={`/products/${line.productId}`} className="shrink-0">
                    <Image src={line.image} alt={line.title} width={80} height={80} className="h-20 w-20 rounded-lg object-cover" />
                  </Link>
                  <div className="min-w-48 flex-1">
                    <Link href={`/products/${line.productId}`} className="font-semibold text-slate-900 hover:text-green-700">
                      {line.title}
                    </Link>
                    <p className="text-sm text-slate-500">{formatEGP(line.unitPrice)} each</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <form action={updateCartAction.bind(null, line.productId, Math.max(1, line.count - 1))}>
                      <button type="submit" aria-label={`Decrease quantity of ${line.title}`} className="rounded-md border border-slate-300 p-2 hover:bg-slate-50">
                        <Minus size={16} />
                      </button>
                    </form>
                    <span className="w-8 text-center font-semibold" aria-label={`Quantity ${line.count}`}>{line.count}</span>
                    <form action={updateCartAction.bind(null, line.productId, line.count + 1)}>
                      <button type="submit" aria-label={`Increase quantity of ${line.title}`} className="rounded-md border border-slate-300 p-2 hover:bg-slate-50">
                        <Plus size={16} />
                      </button>
                    </form>
                  </div>
                  <p className="w-28 text-right font-bold text-slate-900">{formatEGP(line.unitPrice * line.count)}</p>
                  <form action={removeCartItemAction.bind(null, line.productId)}>
                    <button type="submit" aria-label={`Remove ${line.title} from cart`} className="rounded-md p-2 text-red-600 hover:bg-red-50">
                      <Trash2 size={18} />
                    </button>
                  </form>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <Link href="/products" className="font-semibold text-green-700 hover:underline">
                ← Continue Shopping
              </Link>
              <form action={clearCartAction}>
                <ConfirmButton label="Clear Cart" confirmLabel="Confirm Clear" />
              </form>
            </div>
          </section>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6" aria-label="Order summary">
            <h2 className="mb-4 text-xl font-bold text-slate-900">Order Summary</h2>
            {session ? (
              <CouponForm />
            ) : (
              <p className="mb-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                <Link href="/login?callbackUrl=/cart" className="font-semibold text-green-700 hover:underline">Login</Link> to apply a coupon.
              </p>
            )}
            <dl className="space-y-2 text-slate-700">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatEGP(total)}</dd></div>
              {discount > 0 && (
                <div className="flex justify-between text-green-700"><dt>Coupon discount</dt><dd>−{formatEGP(discount)}</dd></div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-lg font-bold text-slate-900">
                <dt>Total</dt><dd>{formatEGP(payable)}</dd>
              </div>
            </dl>
            {session ? (
              <Link href="/checkout" className="mt-6 block rounded-lg bg-green-600 px-6 py-3 text-center font-semibold text-white hover:bg-green-700">
                Proceed to Checkout
              </Link>
            ) : (
              <Link href="/login?callbackUrl=/checkout" className="mt-6 block rounded-lg bg-green-600 px-6 py-3 text-center font-semibold text-white hover:bg-green-700">
                Login to Checkout
              </Link>
            )}
            <p className="mt-3 text-center text-xs text-slate-500">Free delivery on orders over 500 EGP.</p>
          </aside>
        </div>
      )}
    </main>
  );
}
