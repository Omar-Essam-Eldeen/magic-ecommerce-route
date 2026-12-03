import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Delivery Information | FreshCart",
  description: "FreshCart delivery slots, same-day cut-off, fees and what to expect when your order arrives.",
};

export default function DeliveryPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">Delivery Information</h1>
      <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Same-day delivery</h2>
          <p>Place your order before <strong>4:00 PM</strong> and we will deliver it the same day anywhere in Cairo and Giza. Orders placed after 4:00 PM are delivered the next day. Our couriers run from 10:00 AM to 10:00 PM, Saturday to Thursday, and from 2:00 PM on Fridays.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Fees</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Free delivery on all orders over 500 EGP.</li>
            <li>Standard delivery: 30 EGP for orders under 500 EGP.</li>
            <li>Express (under 2 hours, selected districts): 50 EGP.</li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">When your order arrives</h2>
          <p>The courier will call the phone number on your order when they are close. Please check fresh items at the door — anything below standard can be handed back on the spot and removed from your bill. For cash-on-delivery orders, payment is collected after you have checked your items.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Track your delivery</h2>
          <p>Follow your order from placement to your doorstep on the <Link href="/track-order" className="font-semibold text-green-700 hover:underline">Track Order</Link> page or from <Link href="/orders" className="font-semibold text-green-700 hover:underline">My Orders</Link> in your account.</p>
        </section>
      </div>
    </main>
  );
}
