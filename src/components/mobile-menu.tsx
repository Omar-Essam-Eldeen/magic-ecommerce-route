"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import type { Category } from "@/lib/types";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
  { href: "/deals", label: "Deals" },
  { href: "/compare", label: "Compare" },
  { href: "/help", label: "24/7 Help" },
];

export function MobileMenu({ categories, userName }: { categories: Category[]; userName?: string | null }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        className="inline-flex size-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 focus-visible:outline-2 focus-visible:outline-green-600"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {open && (
        <nav aria-label="Mobile" className="absolute inset-x-0 top-full z-40 border-b border-gray-200 bg-white shadow-lg">
          <div className="mx-auto max-w-7xl px-4 py-3">
            <form action="/search" method="get" role="search" className="mb-3 flex overflow-hidden rounded-full border border-gray-300">
              <input
                type="search"
                name="keyword"
                placeholder="Search for products, brands and more..."
                aria-label="Search products"
                className="min-w-0 flex-1 px-4 py-2 text-sm outline-none"
              />
              <button type="submit" aria-label="Search" className="bg-green-600 px-4 text-white hover:bg-green-700">
                <Search className="size-4" />
              </button>
            </form>
            <ul className="flex flex-col">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2.5 font-medium text-gray-800 hover:bg-green-50 hover:text-green-700"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              {categories.length > 0 && (
                <li className="mt-2 border-t border-gray-100 pt-2">
                  <span className="px-3 text-xs font-semibold uppercase tracking-wide text-gray-400">Shop by category</span>
                  <ul className="mt-1">
                    {categories.map((c) => (
                      <li key={c._id}>
                        <Link
                          href={`/categories/${c._id}`}
                          onClick={() => setOpen(false)}
                          className="block rounded-lg px-3 py-2 text-gray-700 hover:bg-green-50 hover:text-green-700"
                        >
                          {c.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              )}
              <li className="mt-2 border-t border-gray-100 pt-3">
                {userName ? (
                  <Link
                    href="/profile"
                    onClick={() => setOpen(false)}
                    className="block rounded-lg bg-green-600 px-3 py-2.5 text-center font-semibold text-white"
                  >
                    My Account ({userName})
                  </Link>
                ) : (
                  <span className="flex gap-2">
                    <Link href="/login" onClick={() => setOpen(false)} className="flex-1 rounded-lg bg-green-600 px-3 py-2.5 text-center font-semibold text-white">
                      Sign In
                    </Link>
                    <Link href="/signup" onClick={() => setOpen(false)} className="flex-1 rounded-lg border border-green-600 px-3 py-2.5 text-center font-semibold text-green-700">
                      Sign Up
                    </Link>
                  </span>
                )}
              </li>
            </ul>
          </div>
        </nav>
      )}
    </div>
  );
}

export default MobileMenu;
