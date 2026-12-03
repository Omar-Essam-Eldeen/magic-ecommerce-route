import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { safe, spFirst, unwrapArray, type SearchParams } from "@/components/catalog-helpers";
import { getBrands } from "@/lib/server-api";
import type { Brand } from "@/lib/types";

export const metadata: Metadata = {
  title: "Brands",
  description: "Browse all brands available at FreshCart.",
};

export default async function BrandsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const q = (spFirst(sp, "q") ?? "").trim().toLowerCase();
  const allBrands = unwrapArray<Brand>(await safe(() => getBrands(), null));
  const brands = q ? allBrands.filter((b) => b.name.toLowerCase().includes(q)) : allBrands;

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-r from-purple-800 to-purple-500 text-white">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1 text-sm text-purple-100">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <ChevronRight className="size-4" aria-hidden />
            <span aria-current="page">Brands</span>
          </nav>
          <h1 className="text-3xl font-extrabold sm:text-4xl">Shop by Brand</h1>
          <p className="mt-1 text-purple-50">{allBrands.length} trusted brands</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6">
        <form action="/brands" method="get" role="search" className="mb-6 flex max-w-md overflow-hidden rounded-full border border-gray-300 bg-white focus-within:border-purple-500">
          <label htmlFor="brand-search" className="sr-only">
            Search brands
          </label>
          <input
            id="brand-search"
            type="search"
            name="q"
            defaultValue={spFirst(sp, "q") ?? ""}
            placeholder="Search brands…"
            className="min-w-0 flex-1 px-4 py-2.5 text-sm outline-none"
          />
          <button type="submit" aria-label="Search brands" className="inline-flex items-center gap-1 bg-purple-600 px-4 text-sm font-semibold text-white transition hover:bg-purple-700">
            <Search className="size-4" /> Search
          </button>
        </form>

        {brands.length === 0 ? (
          <div className="rounded-xl bg-gray-50 p-10 text-center">
            <p className="font-semibold text-gray-900">{q ? `No brands match “${spFirst(sp, "q")}”` : "Brands are temporarily unavailable"}</p>
            {q && (
              <Link href="/brands" className="mt-4 inline-flex h-10 items-center rounded-lg bg-purple-600 px-5 font-semibold text-white hover:bg-purple-700">
                View all brands
              </Link>
            )}
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {brands.map((b) => (
              <li key={b._id}>
                <Link
                  href={`/brands/${b._id}`}
                  className="group flex h-full flex-col items-center gap-3 rounded-2xl border border-gray-200 bg-white p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-purple-300 hover:shadow-md"
                >
                  <span className="relative block h-20 w-full">
                    <Image src={b.image} alt="" fill sizes="(max-width:640px) 50vw, 20vw" className="object-contain" />
                  </span>
                  <span className="font-bold text-gray-900 group-hover:text-purple-700">{b.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
