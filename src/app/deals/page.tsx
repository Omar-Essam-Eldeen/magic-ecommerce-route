import type { Metadata } from "next";
import Link from "next/link";
import { BadgePercent, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { getCompareIdSet, getWishlistIdSet, safe, unwrapList } from "@/components/catalog-helpers";
import { discountPercent } from "@/lib/format";
import { getProducts } from "@/lib/server-api";
import type { Product } from "@/lib/types";

export const metadata: Metadata = {
  title: "Deals",
  description: "Today's best FreshCart deals — biggest discounts on groceries, fashion and electronics.",
};

export default async function DealsPage() {
  const [res, wishlistIds, compareIds] = await Promise.all([
    safe(() => getProducts({ limit: 100 }), null),
    getWishlistIdSet(),
    getCompareIdSet(),
  ]);
  const deals = unwrapList<Product>(res)
    .items.filter((p) => discountPercent(p.price, p.priceAfterDiscount) !== null)
    .sort((a, b) => (discountPercent(b.price, b.priceAfterDiscount) ?? 0) - (discountPercent(a.price, a.priceAfterDiscount) ?? 0));

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1 text-sm text-red-100">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <ChevronRight className="size-4" aria-hidden />
            <span aria-current="page">Deals</span>
          </nav>
          <h1 className="flex items-center gap-2 text-3xl font-extrabold sm:text-4xl">
            <BadgePercent className="size-8" /> Today&apos;s Deals
          </h1>
          <p className="mt-1 text-red-50">{deals.length} discounted products, sorted by biggest saving</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6">
        {deals.length === 0 ? (
          <div className="rounded-xl bg-gray-50 p-10 text-center">
            <p className="font-semibold text-gray-900">No deals available right now</p>
            <p className="mt-1 text-sm text-gray-500">Check back soon — new offers land daily.</p>
            <Link href="/products" className="mt-4 inline-flex h-10 items-center rounded-lg bg-green-600 px-5 font-semibold text-white hover:bg-green-700">
              Browse all products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {deals.map((p) => (
              <ProductCard key={p._id} product={p} inWishlist={wishlistIds.has(p._id)} inCompare={compareIds.has(p._id)} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
