import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Returns & Refunds | FreshCart",
  description: "FreshCart return windows, refund methods and how to return a product.",
};

export default function ReturnsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">Returns &amp; Refunds</h1>
      <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Fresh products</h2>
          <p>Check your fresh items at the door. If anything does not meet your expectations — bruised produce, short expiry, wrong item — hand it straight back to the courier and it will be removed from your bill or refunded in full. No questions, no forms.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Sealed &amp; packaged products</h2>
          <p>Unopened packaged products can be returned within 14 days of delivery. Contact us from the <Link href="/contact" className="font-semibold text-green-700 hover:underline">contact page</Link> with your order number and we will arrange a pickup or add the item to your next delivery.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Damaged or wrong items</h2>
          <p>If an item arrives damaged, expired or different from what you ordered, tell us within 48 hours of delivery. We will replace it free of charge or refund it — your choice.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Refund methods &amp; timing</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Cash on delivery orders: refund in cash on your next delivery, or as wallet credit.</li>
            <li>Card orders: refunded to the same card within 5–10 business days, depending on your bank.</li>
            <li>Coupon discounts are re-applied proportionally; a fully refunded order restores your coupon where possible.</li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Items we cannot take back</h2>
          <p>For food-safety reasons we cannot accept opened perishables after the courier has left, or products that were stored incorrectly after delivery. Everything else is covered above.</p>
        </section>
      </div>
    </main>
  );
}
