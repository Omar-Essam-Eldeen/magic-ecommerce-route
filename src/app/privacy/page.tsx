import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | FreshCart",
  description: "How FreshCart collects, uses, stores and protects your personal data.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">Privacy Policy</h1>
      <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">1. Data we collect</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Account data:</strong> your name, email address, phone number and a securely hashed password.</li>
            <li><strong>Order data:</strong> delivery addresses, order history and payment method type (we never store card numbers).</li>
            <li><strong>Shopping data:</strong> your cart, wishlist and comparison selections, stored in cookies for guests and in your account when signed in.</li>
            <li><strong>Technical data:</strong> basic server logs needed to operate and secure the store.</li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">2. How we use it</h2>
          <p>We use your data only to run FreshCart: to create and secure your account, process and deliver orders, apply coupons, send password-reset codes and order updates, and answer support messages. We do not sell your personal data, and we do not use it for advertising.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">3. Payments</h2>
          <p>Card payments are processed by Stripe. Your card details go directly to Stripe over an encrypted connection; FreshCart receives only a payment confirmation. Cash-on-delivery orders involve no online payment data.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">4. Cookies</h2>
          <p>We use essential first-party cookies only — see the <Link href="/cookies" className="font-semibold text-green-700 hover:underline">Cookie Policy</Link> for the full list. There are no advertising or cross-site tracking cookies.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">5. Security</h2>
          <p>Your sign-in token is stored in an httpOnly cookie that scripts cannot read. Passwords are hashed by our backend and never stored in plain text. Access to account data is restricted to what each page needs.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">6. Your rights</h2>
          <p>You can view and update your name, email, phone and addresses any time from your <Link href="/profile" className="font-semibold text-green-700 hover:underline">profile</Link>. To request a copy of your data or delete your account, contact us from the <Link href="/contact" className="font-semibold text-green-700 hover:underline">contact page</Link> and we will respond within one business day.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">7. Changes</h2>
          <p>If we change this policy we will update this page and note the change at sign-in. Continued use of FreshCart after a change means you accept the updated policy.</p>
        </section>
      </div>
    </main>
  );
}
