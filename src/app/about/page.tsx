import type { Metadata } from "next";
import Link from "next/link";
import { Leaf, ShieldCheck, Truck } from "lucide-react";

export const metadata: Metadata = {
  title: "About FreshCart | FreshCart",
  description: "FreshCart delivers fresh groceries, pantry staples and household essentials to homes across Cairo and Giza.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">About FreshCart</h1>
      <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Who we are</h2>
          <p>FreshCart is an online grocery store built for busy households in Egypt. We stock fresh produce, meat and dairy, pantry staples, snacks, beverages and everyday household essentials — thousands of products from the brands you know, delivered to your door.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">What we promise</h2>
          <ul className="space-y-4">
            <li className="flex gap-3"><Leaf className="shrink-0 text-green-600" /> <span><strong>Fresh first.</strong> Produce is sourced daily and checked by hand before it goes into your bag. If it is not good enough for our own table, it does not ship.</span></li>
            <li className="flex gap-3"><Truck className="shrink-0 text-green-600" /> <span><strong>Fast delivery.</strong> Order before 4 PM for same-day delivery in Cairo and Giza, with free delivery on orders over 500 EGP.</span></li>
            <li className="flex gap-3"><ShieldCheck className="shrink-0 text-green-600" /> <span><strong>Honest prices.</strong> Clear discounts, working coupon codes and cash-on-delivery if you prefer to pay at the door.</span></li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">How it works</h2>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Browse categories or search for what you need.</li>
            <li>Add items to your cart — as a guest or with an account.</li>
            <li>Check out with cash on delivery or secure card payment.</li>
            <li>Track your order from your account until it reaches your door.</li>
          </ol>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Talk to us</h2>
          <p>Questions, feedback or a product you wish we stocked? Reach us any time on the <Link href="/contact" className="font-semibold text-green-700 hover:underline">contact page</Link> — real people read every message.</p>
        </section>
      </div>
    </main>
  );
}
