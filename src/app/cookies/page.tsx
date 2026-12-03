import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cookie Policy | FreshCart",
  description: "The cookies FreshCart uses to keep you signed in, remember your cart and wishlist, and run the store.",
};

const rows = [
  { name: "fc_token", purpose: "Keeps you signed in securely (httpOnly, not readable by scripts).", duration: "90 days" },
  { name: "fc_user", purpose: "Stores your name, email and role so pages can greet you and protect account areas.", duration: "90 days" },
  { name: "fc_guest_cart", purpose: "Remembers your cart while you shop as a guest.", duration: "30 days" },
  { name: "fc_guest_wishlist", purpose: "Remembers products you saved to your wishlist as a guest.", duration: "30 days" },
  { name: "fc_compare", purpose: "Remembers up to 4 products you selected for comparison.", duration: "30 days" },
];

export default function CookiesPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">Cookie Policy</h1>
      <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 text-slate-700">
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">What cookies we use</h2>
          <p className="mb-4">FreshCart uses only essential cookies — the minimum needed to run the store. We do not use advertising or cross-site tracking cookies. All cookies below are first-party and marked httpOnly where they hold account data, so they cannot be read by JavaScript.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-140 text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th scope="col" className="py-2 pr-4">Cookie</th>
                  <th scope="col" className="py-2 pr-4">Purpose</th>
                  <th scope="col" className="py-2">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.name}>
                    <td className="py-2 pr-4 font-mono text-slate-900">{r.name}</td>
                    <td className="py-2 pr-4">{r.purpose}</td>
                    <td className="py-2">{r.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">Managing cookies</h2>
          <p>You can delete or block cookies in your browser settings at any time. Blocking essential cookies will sign you out and clear your guest cart and wishlist, and checkout will not be available. Signing out of FreshCart removes the account cookies immediately.</p>
        </section>
        <section>
          <h2 className="mb-2 text-xl font-bold text-slate-900">More information</h2>
          <p>See our <Link href="/privacy" className="font-semibold text-green-700 hover:underline">Privacy Policy</Link> for how we handle your personal data, or <Link href="/contact" className="font-semibold text-green-700 hover:underline">contact us</Link> with any question.</p>
        </section>
      </div>
    </main>
  );
}
