import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getOrder } from "@/lib/server-api";
import { getSession } from "@/lib/session";
import { formatEGP } from "@/lib/format";
import type { Order } from "@/lib/types";

export const metadata: Metadata = {
  title: "Order Details | FreshCart",
  description: "Items, totals, payment and delivery status for your FreshCart order.",
};

function statusBadge(order: Order) {
  if (order.isDelivered)
    return <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">Delivered</span>;
  if (order.isPaid)
    return <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">Paid — Preparing</span>;
  return <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700">Pending</span>;
}

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect(`/login?callbackUrl=/orders/${id}`);

  let order: Order;
  try {
    order = await getOrder(session.token, id);
  } catch {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <Link href="/orders" className="mb-4 inline-block font-semibold text-green-700 hover:underline">
        ← Back to My Orders
      </Link>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-slate-900">Order #{order.id ?? order._id.slice(-8)}</h1>
        {statusBadge(order)}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <section className="lg:col-span-2" aria-label="Order items">
          <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {order.cartItems.map((item) => (
              <li key={item._id} className="flex items-center gap-4 p-4">
                <Link href={`/products/${item.product._id}`}>
                  <Image src={item.product.imageCover} alt={item.product.title} width={64} height={64} className="h-16 w-16 rounded-lg object-cover" />
                </Link>
                <div className="flex-1">
                  <Link href={`/products/${item.product._id}`} className="font-semibold text-slate-900 hover:text-green-700">
                    {item.product.title}
                  </Link>
                  <p className="text-sm text-slate-500">{formatEGP(item.price)} × {item.count}</p>
                </div>
                <p className="font-bold text-slate-900">{formatEGP(item.price * item.count)}</p>
              </li>
            ))}
          </ul>
        </section>

        <aside className="h-fit space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6" aria-label="Order totals">
            <h2 className="mb-3 text-lg font-bold text-slate-900">Totals</h2>
            <dl className="space-y-2 text-slate-700">
              <div className="flex justify-between"><dt>Shipping</dt><dd>{formatEGP(order.shippingPrice)}</dd></div>
              <div className="flex justify-between"><dt>Tax</dt><dd>{formatEGP(order.taxPrice)}</dd></div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-lg font-bold text-slate-900">
                <dt>Total</dt><dd>{formatEGP(order.totalOrderPrice)}</dd>
              </div>
            </dl>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6" aria-label="Delivery details">
            <h2 className="mb-3 text-lg font-bold text-slate-900">Delivery</h2>
            <dl className="space-y-2 text-slate-700">
              <div><dt className="text-sm text-slate-500">Address</dt><dd>{order.shippingAddress.details}, {order.shippingAddress.city}</dd></div>
              <div><dt className="text-sm text-slate-500">Phone</dt><dd>{order.shippingAddress.phone}</dd></div>
              <div><dt className="text-sm text-slate-500">Payment</dt><dd>{order.paymentMethodType === "cash" ? "Cash on delivery" : "Card"}{order.isPaid ? " (paid)" : " (unpaid)"}</dd></div>
              <div>
                <dt className="text-sm text-slate-500">Placed</dt>
                <dd>{new Date(order.createdAt).toLocaleString("en-GB")}</dd>
              </div>
              {order.isDelivered && order.deliveredAt && (
                <div>
                  <dt className="text-sm text-slate-500">Delivered</dt>
                  <dd>{new Date(order.deliveredAt).toLocaleString("en-GB")}</dd>
                </div>
              )}
            </dl>
          </section>
        </aside>
      </div>
    </main>
  );
}
