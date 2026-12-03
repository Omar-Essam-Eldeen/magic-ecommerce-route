import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAddresses, getCart } from "@/lib/server-api";
import { getSession } from "@/lib/session";
import { formatEGP } from "@/lib/format";
import type { Address } from "@/lib/types";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = {
  title: "Checkout | FreshCart",
  description: "Review your FreshCart order, choose a delivery address and pay securely.",
};

export default async function CheckoutPage() {
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/checkout");

  let cart = null;
  try {
    const res = await getCart(session.token);
    cart = res.data;
  } catch {
    cart = null;
  }
  if (!cart || cart.products.length === 0) redirect("/cart");

  let addresses: Address[] = [];
  try {
    addresses = await getAddresses(session.token);
  } catch {
    addresses = [];
  }

  const payable = cart.totalPriceAfterDiscount ?? cart.totalCartPrice;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold text-slate-900">Checkout</h1>
      <div className="grid gap-8 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2" aria-label="Checkout form">
          <CheckoutForm addresses={addresses} />
        </section>
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6" aria-label="Order summary">
          <h2 className="mb-4 text-xl font-bold text-slate-900">Your Order</h2>
          <ul className="space-y-3">
            {cart.products.map((item) => (
              <li key={item._id} className="flex items-center gap-3">
                <Image src={item.product.imageCover} alt={item.product.title} width={48} height={48} className="h-12 w-12 rounded-lg object-cover" />
                <span className="flex-1 text-sm text-slate-800">
                  {item.product.title} <span className="text-slate-500">× {item.count}</span>
                </span>
                <span className="text-sm font-semibold">{formatEGP(item.price * item.count)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-slate-700">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatEGP(cart.totalCartPrice)}</dd></div>
            {cart.totalPriceAfterDiscount !== undefined && (
              <div className="flex justify-between text-green-700">
                <dt>Coupon discount</dt>
                <dd>−{formatEGP(cart.totalCartPrice - cart.totalPriceAfterDiscount)}</dd>
              </div>
            )}
            <div className="flex justify-between"><dt>Delivery</dt><dd>Calculated at delivery</dd></div>
            <div className="flex justify-between text-lg font-bold text-slate-900"><dt>Total</dt><dd>{formatEGP(payable)}</dd></div>
          </dl>
          <Link href="/cart" className="mt-4 inline-block text-sm font-semibold text-green-700 hover:underline">
            ← Back to cart
          </Link>
        </aside>
      </div>
    </main>
  );
}
