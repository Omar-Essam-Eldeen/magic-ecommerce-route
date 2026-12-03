import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Help Center | FreshCart",
  description: "Answers to common FreshCart questions: ordering, payment, delivery, returns and your account.",
};

const faqs = [
  {
    q: "How do I place an order?",
    a: "Browse the shop, add products to your cart, then go to checkout. You can pay cash on delivery or by card. You will need an account to complete checkout so we can track your order.",
  },
  {
    q: "Do I need an account to shop?",
    a: "You can browse, search and fill your cart or wishlist as a guest. An account is only required at checkout, and your guest cart and wishlist are merged into your account when you sign in.",
  },
  {
    q: "How can I pay?",
    a: "We accept cash on delivery and online card payment through Stripe. Card details are processed securely by Stripe and never touch our servers.",
  },
  {
    q: "How long does delivery take?",
    a: "Orders placed before 4 PM are delivered the same day in Cairo and Giza. Orders placed later arrive the next day. See the Delivery page for full details.",
  },
  {
    q: "How do I track my order?",
    a: "Open My Orders in your account, or use the Track Order page with your order ID. You will see whether your order is pending, paid and being prepared, or delivered.",
  },
  {
    q: "Can I return a product?",
    a: "Yes. Fresh products can be returned at the door if quality is not as expected, and sealed products within 14 days. Read the Returns page for the full policy.",
  },
  {
    q: "How do coupon codes work?",
    a: "Enter your code in the coupon box on the cart page while signed in. The discount is applied to your cart total immediately and stays attached to your order at checkout.",
  },
  {
    q: "I forgot my password. What now?",
    a: "Use the Forgot password link on the sign-in page. We email you a 6-digit code; enter it and choose a new password.",
  },
];

export default function HelpPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold text-slate-900">Help Center</h1>
      <p className="mb-8 text-slate-500">
        Quick answers to the questions we hear most. Still stuck?{" "}
        <Link href="/contact" className="font-semibold text-green-700 hover:underline">Contact our support team</Link>.
      </p>
      <div className="space-y-4">
        {faqs.map(({ q, a }) => (
          <details key={q} className="rounded-2xl border border-slate-200 bg-white p-5">
            <summary className="cursor-pointer font-bold text-slate-900">{q}</summary>
            <p className="mt-3 text-slate-600">{a}</p>
          </details>
        ))}
      </div>
      <nav className="mt-10 flex flex-wrap gap-3" aria-label="Related pages">
        <Link href="/shipping" className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">Shipping</Link>
        <Link href="/returns" className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">Returns</Link>
        <Link href="/track-order" className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">Track Order</Link>
        <Link href="/contact" className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700">Contact Us</Link>
      </nav>
    </main>
  );
}
