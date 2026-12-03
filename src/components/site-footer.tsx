import Image from "next/image";
import Link from "next/link";
import { CreditCard, Headset, Mail, MapPin, Phone, RotateCcw, ShieldCheck, Truck } from "lucide-react";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5Z" />
    </svg>
  );
}
function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M17.8 4h2.7l-6 6.8L21.5 20h-5.5l-4.3-5.6L6.7 20H4l6.4-7.3L3.7 4h5.6l3.9 5.1L17.8 4Zm-1 14.3h1.5L8.6 5.6H7l9.8 12.7Z" />
    </svg>
  );
}
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}
function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.7 19 12 19 12 19s6.3 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.2V8.8L15.5 12 10 15.2Z" />
    </svg>
  );
}
import type { Category } from "@/lib/types";

const trustItems = [
  { icon: Truck, title: "Free Shipping", text: "On orders over 500 EGP" },
  { icon: RotateCcw, title: "Easy Returns", text: "14-day return policy" },
  { icon: ShieldCheck, title: "Secure Payment", text: "100% secure checkout" },
  { icon: Headset, title: "24/7 Support", text: "Contact us anytime" },
];

export function SiteFooter({ categories = [] }: { categories?: Category[] }) {
  const shopLinks = [
    { href: "/products", label: "All Products" },
    { href: "/categories", label: "Categories" },
    { href: "/brands", label: "Brands" },
    { href: "/deals", label: "Deals" },
    ...categories.slice(0, 3).map((c) => ({ href: `/categories/${c._id}`, label: c.name })),
  ];
  const accountLinks = [
    { href: "/profile", label: "My Account" },
    { href: "/orders", label: "Order History" },
    { href: "/wishlist", label: "Wishlist" },
    { href: "/cart", label: "Shopping Cart" },
    { href: "/login", label: "Sign In" },
    { href: "/signup", label: "Create Account" },
  ];
  const supportLinks = [
    { href: "/contact", label: "Contact Us" },
    { href: "/help", label: "Help Center" },
    { href: "/shipping", label: "Shipping Info" },
    { href: "/returns", label: "Returns & Refunds" },
    { href: "/track-order", label: "Track Order" },
    { href: "/delivery", label: "Delivery" },
  ];
  const legalLinks = [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
    { href: "/cookies", label: "Cookie Policy" },
    { href: "/about", label: "About Us" },
  ];

  const col = (title: string, links: { href: string; label: string }[]) => (
    <nav aria-label={title}>
      <h3 className="mb-4 font-bold text-white">{title}</h3>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={`${l.href}-${l.label}`}>
            <Link href={l.href} className="text-sm text-slate-300 transition hover:text-green-400">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <footer className="mt-auto">
      <section aria-label="Shopping benefits" className="bg-green-50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 lg:grid-cols-4">
          {trustItems.map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
                <item.icon className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-bold text-gray-900">{item.title}</span>
                <span className="block text-xs text-gray-500">{item.text}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="bg-[#0f172a] text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <span className="inline-block rounded-lg bg-white px-3 py-1.5">
              <Image src="/images/freshcart-logo.svg" alt="FreshCart" width={140} height={34} className="h-8 w-auto" />
            </span>
            <p className="mt-4 max-w-sm text-sm leading-relaxed">
              FreshCart is your one-stop destination for quality products. From fashion to electronics, we bring you the
              best brands at competitive prices with a seamless shopping experience.
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              <li>
                <a href="tel:+18001234567" className="inline-flex items-center gap-2 hover:text-green-400">
                  <Phone className="size-4 text-green-500" /> +1 (800) 123-4567
                </a>
              </li>
              <li>
                <a href="mailto:support@freshcart.com" className="inline-flex items-center gap-2 hover:text-green-400">
                  <Mail className="size-4 text-green-500" /> support@freshcart.com
                </a>
              </li>
              <li className="inline-flex items-center gap-2">
                <MapPin className="size-4 text-green-500" /> 123 Commerce Street, New York, NY 10001
              </li>
            </ul>
            <div className="mt-5 flex gap-2">
              {[
                { href: "https://www.facebook.com/", label: "FreshCart on Facebook", Icon: FacebookIcon },
                { href: "https://twitter.com/", label: "FreshCart on Twitter", Icon: TwitterIcon },
                { href: "https://www.instagram.com/", label: "FreshCart on Instagram", Icon: InstagramIcon },
                { href: "https://www.youtube.com/", label: "FreshCart on YouTube", Icon: YoutubeIcon },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="inline-flex size-9 items-center justify-center rounded-full bg-slate-800 text-white transition hover:bg-green-600"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>
          {col("Shop", shopLinks)}
          {col("Account", accountLinks)}
          {col("Support", supportLinks)}
          {col("Legal", legalLinks)}
        </div>
        <div className="border-t border-slate-800">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-sm text-slate-400">
            <p>© 2026 FreshCart. All rights reserved.</p>
            <ul className="flex items-center gap-4" aria-label="Accepted payments">
              {["Visa", "Mastercard", "PayPal"].map((p) => (
                <li key={p} className="inline-flex items-center gap-1.5">
                  <CreditCard className="size-4" /> {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
