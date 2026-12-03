import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getOrder } from "@/lib/server-api";
import { getSession } from "@/lib/session";
import { formatEGP } from "@/lib/format";
import type { Order } from "@/lib/types";

export const metadata: Metadata = {
  title: "Track Your Order | FreshCart",
  description: "Enter your FreshCart order ID to see its payment and delivery status.",
};

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;
  const session = await getSession();

  let order: Order | null = null;
  let error: string | null = null;
  if (orderId && session) {
    try {
      order = await getOrder(session.token, orderId.trim());
    } catch {
      error = "We could not find an order with that ID on your account. Check the ID and try again.";
    }
  }

  const steps = ["Order placed", "Paid & preparing", "Delivered"];
  const activeStep = order ? (order.isDelivered ? 2 : order.isPaid ? 1 : 0) : -1;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold text-slate-900">Track Your Order</h1>
      <p className="mb-8 text-slate-500">Enter the order ID from your orders page or confirmation to see where your delivery stands.</p>

      {!session ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="mb-2 text-lg font-semibold text-slate-800">Sign in to track your order</p>
          <p className="mb-6 text-slate-500">Order tracking is linked to your account so only you can see your deliveries.</p>
          <Link href="/login?callbackUrl=/track-order" className="inline-block rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700">
            Sign In
          </Link>
        </section>
      ) : (
        <>
          <form method="get" action="/track-order" className="mb-8 flex gap-2">
            <label htmlFor="order-id" className="sr-only">Order ID</label>
            <input
              id="order-id"
              name="orderId"
              required
              defaultValue={orderId ?? ""}
              placeholder="Order ID, e.g. 64f2…"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
            <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white hover:bg-green-700">
              <Search size={18} /> Track
            </button>
          </form>

          {error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}

          {order && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6" aria-label="Order status">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-slate-900">Order #{order.id ?? order._id.slice(-8)}</h2>
                <span className="font-bold text-slate-900">{formatEGP(order.totalOrderPrice)}</span>
              </div>
              <ol className="mb-6 grid gap-3 sm:grid-cols-3">
                {steps.map((label, i) => (
                  <li
                    key={label}
                    aria-current={i === activeStep ? "step" : undefined}
                    className={`rounded-lg px-3 py-2 text-center text-sm font-semibold ${
                      i <= activeStep ? "bg-green-600 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {label}
                  </li>
                ))}
              </ol>
              <dl className="space-y-2 text-slate-700">
                <div className="flex justify-between"><dt>Items</dt><dd>{order.cartItems.length}</dd></div>
                <div className="flex justify-between"><dt>Payment</dt><dd>{order.paymentMethodType === "cash" ? "Cash on delivery" : "Card"}{order.isPaid ? " (paid)" : " (unpaid)"}</dd></div>
                <div className="flex justify-between"><dt>Deliver to</dt><dd>{order.shippingAddress.details}, {order.shippingAddress.city}</dd></div>
                <div className="flex justify-between"><dt>Placed</dt><dd>{new Date(order.createdAt).toLocaleString("en-GB")}</dd></div>
              </dl>
              <Link href={`/orders/${order._id}`} className="mt-5 inline-block font-semibold text-green-700 hover:underline">
                View full order details →
              </Link>
            </section>
          )}

          <p className="mt-6 text-center text-sm text-slate-500">
            Don&apos;t know your order ID? <Link href="/orders" className="font-semibold text-green-700 hover:underline">See all your orders</Link>.
          </p>
        </>
      )}
    </main>
  );
}
