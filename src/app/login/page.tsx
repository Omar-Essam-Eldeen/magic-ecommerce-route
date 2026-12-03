import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { BadgePercent, ShieldCheck, Truck } from "lucide-react";
import { getSession } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign In | FreshCart",
  description: "Sign in to your FreshCart account to check out, track orders and manage your profile.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  const session = await getSession();
  if (session) redirect(callbackUrl && callbackUrl.startsWith("/") ? callbackUrl : "/profile");

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white lg:grid-cols-2">
        <section className="hidden bg-green-50 p-10 lg:block" aria-label="Why shop with FreshCart">
          <Image src="/images/login-cart.png" alt="FreshCart grocery cart full of fresh products" width={560} height={400} className="mx-auto mb-8 rounded-2xl object-cover" priority />
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Fresh groceries, delivered fast</h2>
          <ul className="space-y-4 text-slate-700">
            <li className="flex gap-3"><Truck className="shrink-0 text-green-600" /> Same-day delivery on orders placed before 4 PM.</li>
            <li className="flex gap-3"><BadgePercent className="shrink-0 text-green-600" /> Weekly deals and member-only coupon codes.</li>
            <li className="flex gap-3"><ShieldCheck className="shrink-0 text-green-600" /> Secure checkout with cash on delivery or card.</li>
          </ul>
        </section>
        <section className="p-8 sm:p-10" aria-label="Sign in form">
          <h1 className="mb-2 text-3xl font-bold text-slate-900">Welcome back</h1>
          <p className="mb-8 text-slate-500">Sign in with your email and password to continue.</p>
          <LoginForm callbackUrl={callbackUrl} />
        </section>
      </div>
    </main>
  );
}
