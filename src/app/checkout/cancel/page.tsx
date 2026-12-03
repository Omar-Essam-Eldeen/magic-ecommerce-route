import type { Metadata } from "next";
import Link from "next/link";
import { XCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Payment Cancelled | FreshCart",
  description: "Your FreshCart payment was cancelled. Your cart is still saved — you can try again any time.",
};

export default function CheckoutCancelPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16 text-center">
      <XCircle className="mx-auto mb-4 text-red-500" size={72} aria-hidden />
      <h1 className="mb-3 text-3xl font-bold text-slate-900">Payment cancelled</h1>
      <p className="mb-8 text-slate-600">
        No charge was made. Your cart is still saved, so you can return to checkout and try
        again whenever you are ready — or pay cash on delivery instead.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/checkout" className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700">
          Back to Checkout
        </Link>
        <Link href="/cart" className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50">
          View Cart
        </Link>
      </div>
    </main>
  );
}
