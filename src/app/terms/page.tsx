import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | FreshCart",
  description: "The terms that govern your use of FreshCart and purchases made through the store.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">Terms of Service</h1>
      <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">1. Using FreshCart</h2>
          <p>By creating an account or placing an order you agree to these terms. You must provide accurate contact and delivery information; we are not responsible for failed deliveries caused by incorrect addresses or unreachable phone numbers.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">2. Products &amp; prices</h2>
          <p>All prices are shown in Egyptian Pounds (EGP) and include applicable taxes unless stated otherwise. Product images are illustrative; weights for fresh items are approximate and small variations are normal. We may correct pricing errors and will contact you before charging a different amount.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">3. Orders &amp; payment</h2>
          <p>An order is confirmed when it appears in your <Link href="/orders" className="font-semibold text-green-700 hover:underline">orders list</Link>. We accept cash on delivery and card payment via Stripe. If a product becomes unavailable after you order, we will contact you to offer a substitute or a refund of that item.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">4. Coupons &amp; promotions</h2>
          <p>Coupon codes apply only while signed in, cannot be combined unless stated, and may have minimum-order or expiry conditions shown at the time of use. We may end a promotion at any time; orders already placed keep their discount.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">5. Delivery &amp; returns</h2>
          <p>Delivery areas, fees and times are described in our <Link href="/shipping" className="font-semibold text-green-700 hover:underline">Shipping Policy</Link>. Returns and refunds follow our <Link href="/returns" className="font-semibold text-green-700 hover:underline">Returns Policy</Link>, which forms part of these terms.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">6. Your account</h2>
          <p>You are responsible for keeping your password confidential and for activity under your account. Tell us immediately if you suspect unauthorized use. We may suspend accounts that abuse promotions, place fraudulent orders or violate these terms.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">7. Liability</h2>
          <p>FreshCart is provided on an &ldquo;as available&rdquo; basis. To the extent permitted by law, our liability for any order is limited to the amount you paid for that order. Nothing in these terms limits your statutory consumer rights.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">8. Contact</h2>
          <p>Questions about these terms? Reach us on the <Link href="/contact" className="font-semibold text-green-700 hover:underline">contact page</Link>.</p>
        </section>
      </div>
    </main>
  );
}
