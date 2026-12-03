import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <p className="text-7xl font-extrabold text-green-600">404</p>
      <h1 className="mt-3 text-3xl font-bold text-gray-900">Page not found</h1>
      <p className="mt-2 text-gray-500">The page you are looking for doesn&apos;t exist or has been moved.</p>
      <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-lg bg-green-600 px-6 font-semibold text-white transition hover:bg-green-700">
        Go to Homepage
      </Link>
      <nav aria-label="Popular destinations" className="mt-8">
        <p className="mb-3 font-medium text-gray-900">Popular destinations</p>
        <ul className="flex flex-wrap justify-center gap-2">
          {[
            { href: "/products", label: "All Products" },
            { href: "/categories", label: "Categories" },
            { href: "/brands", label: "Brands" },
            { href: "/deals", label: "Deals" },
            { href: "/contact", label: "Contact Us" },
          ].map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="inline-flex h-10 items-center rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 transition hover:border-green-600 hover:text-green-700"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
