import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Package } from "lucide-react";
import { getUserOrders } from "@/lib/server-api";
import { getSession } from "@/lib/session";
import { formatEGP } from "@/lib/format";
import type { Order } from "@/lib/types";

export const metadata: Metadata = {
  title: "My Orders | FreshCart",
  description: "View and track all your FreshCart orders, payment status and delivery progress.",
};

function statusBadge(order: Order) {
  if (order.isDelivered)
    return <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">Delivered</span>;
  if (order.isPaid)
    return <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">Paid — Preparing</span>;
  return <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700">Pending</span>;
}

export default async function OrdersPage() {
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/orders");

  let orders: Order[] = [];
  let error: string | null = null;
  try {
    orders = await getUserOrders(session.token, session.user.id);
  } catch (e) {
    error = e instanceof Error ? e.message : "Could not load your orders.";
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="mb-8 flex items-center gap-2 text-3xl font-bold text-slate-900">
        <Package className="text-green-600" /> My Orders
      </h1>

      {error && <p role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}

      {!error && orders.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="mb-2 text-lg font-semibold text-slate-800">No orders yet</p>
          <p className="mb-6 text-slate-500">When you place an order it will appear here with its delivery status.</p>
          <Link href="/products" className="inline-block rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700">
            Start Shopping
          </Link>
        </section>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order._id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">Order #{order.id ?? order._id.slice(-8)}</p>
                  <p className="text-sm text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                    {" · "}
                    {order.cartItems.length} item{order.cartItems.length === 1 ? "" : "s"}
                    {" · "}
                    {order.paymentMethodType === "cash" ? "Cash on delivery" : "Card"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {statusBadge(order)}
                  <span className="font-bold text-slate-900">{formatEGP(order.totalOrderPrice)}</span>
                  <Link href={`/orders/${order._id}`} className="rounded-lg border border-green-600 px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-50">
                    View Details
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
