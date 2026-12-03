import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PaginationLinks } from "@/components/pagination-links";
import { ProductCard } from "@/components/product-card";
import {
  getCompareIdSet,
  getWishlistIdSet,
  safe,
  spFirst,
  spNum,
  unwrapList,
  unwrapOne,
  type SearchParams,
} from "@/components/catalog-helpers";
import { getBrand, getProducts } from "@/lib/server-api";
import type { Brand, Product } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const brand = unwrapOne<Brand>(await safe(() => getBrand(id), null));
  if (!brand) return { title: "Brand" };
  return {
    title: brand.name,
    description: `Shop ${brand.name} products at FreshCart with free shipping over 500 EGP.`,
    openGraph: { title: brand.name, images: brand.image ? [{ url: brand.image }] : undefined },
  };
}

export default async function BrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const brand = unwrapOne<Brand>(await safe(() => getBrand(id), null));
  if (!brand) notFound();

  const page = spNum(sp, "page") ?? 1;
  const sort = spFirst(sp, "sort");

  const [productsRes, wishlistIds, compareIds] = await Promise.all([
    safe(() => getProducts({ brand: id, page, limit: 20, sort: sort || undefined }), null),
    getWishlistIdSet(),
    getCompareIdSet(),
  ]);
  const { items: products, currentPage, totalPages, total } = unwrapList<Product>(productsRes);

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-r from-purple-800 to-purple-500 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-5 px-4 py-10">
          <span className="relative block size-24 shrink-0 overflow-hidden rounded-2xl bg-white p-2">
            <Image src={brand.image} alt={`${brand.name} logo`} fill sizes="96px" className="object-contain p-2" />
          </span>
          <div>
            <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1 text-sm text-purple-100">
              <Link href="/" className="hover:underline">
                Home
              </Link>
              <ChevronRight className="size-4" aria-hidden />
              <Link href="/brands" className="hover:underline">
                Brands
              </Link>
              <ChevronRight className="size-4" aria-hidden />
              <span aria-current="page">{brand.name}</span>
            </nav>
            <h1 className="text-3xl font-extrabold sm:text-4xl">{brand.name}</h1>
            <p className="mt-1 text-purple-50">{total} products from {brand.name}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6">
        {products.length === 0 ? (
          <div className="rounded-xl bg-gray-50 p-10 text-center">
            <p className="font-semibold text-gray-900">No products from this brand yet</p>
            <Link href="/brands" className="mt-4 inline-flex h-10 items-center rounded-lg bg-purple-600 px-5 font-semibold text-white hover:bg-purple-700">
              Browse other brands
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} inWishlist={wishlistIds.has(p._id)} inCompare={compareIds.has(p._id)} />
            ))}
          </div>
        )}

        <PaginationLinks basePath={`/brands/${brand._id}`} searchParams={sp} currentPage={currentPage} totalPages={totalPages} />
      </section>
    </div>
  );
}
