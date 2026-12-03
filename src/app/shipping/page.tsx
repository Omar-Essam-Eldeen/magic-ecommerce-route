import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Shipping Policy | FreshCart",
  description: "FreshCart shipping areas, fees, delivery times and order cut-off times.",
};

export default function ShippingPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">Shipping Policy</h1>
      <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Delivery areas</h2>
          <p>We currently deliver across Cairo and Giza, including Nasr City, Heliopolis, Maadi, Zamalek, Dokki, Mohandessin, 6th of October and New Cairo. We are expanding to Alexandria and Mansoura soon.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Delivery fees</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Orders over 500 EGP: free delivery.</li>
            <li>Orders under 500 EGP: 30 EGP delivery fee.</li>
            <li>Express delivery (under 2 hours, selected areas): 50 EGP.</li>
          </ul>
          <p className="mt-2">The exact fee for your order is shown in your order details after checkout.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Delivery times</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Order before 4:00 PM — delivered the same day.</li>
            <li>Order after 4:00 PM — delivered the next day.</li>
            <li>Delivery window: 10:00 AM to 10:00 PM, Saturday to Thursday; Friday from 2:00 PM.</li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">How your order is packed</h2>
          <p>Fresh and frozen items travel in insulated bags with ice packs. Fragile items are packed separately. If anything arrives damaged or below our quality standard, hand it back to the courier and we will refund or replace it — see our <Link href="/returns" className="font-semibold text-green-700 hover:underline">Returns policy</Link>.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Missed delivery</h2>
          <p>If nobody is available to receive the order, the courier will call the phone number on your order and wait up to 10 minutes. After that the order returns to us and we will contact you to reschedule; a second delivery attempt may carry the standard delivery fee.</p>
        </section>
      </div>
    </main>
  );
}
