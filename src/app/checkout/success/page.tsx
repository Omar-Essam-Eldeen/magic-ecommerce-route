import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Order Placed | FreshCart",
  description: "Your FreshCart order was placed successfully. Track it from your orders page.",
};

export default function CheckoutSuccessPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16 text-center">
      <CheckCircle2 className="mx-auto mb-4 text-green-600" size={72} aria-hidden />
      <h1 className="mb-3 text-3xl font-bold text-slate-900">Thank you! Your order is placed.</h1>
      <p className="mb-8 text-slate-600">
        We have received your order and will start preparing it right away. You can follow its
        status any time from your orders page.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/orders" className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700">
          View My Orders
        </Link>
        <Link href="/products" className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50">
          Continue Shopping
        </Link>
      </div>
    </main>
  );
}
