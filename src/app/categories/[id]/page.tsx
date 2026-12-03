import type { Metadata } from "next";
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
  unwrapArray,
  unwrapList,
  unwrapOne,
  type SearchParams,
} from "@/components/catalog-helpers";
import { getCategory, getProducts, getSubCategoriesByCategory } from "@/lib/server-api";
import type { Category, Product, SubCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const category = unwrapOne<Category>(await safe(() => getCategory(id), null));
  if (!category) return { title: "Category" };
  return {
    title: category.name,
    description: `Shop ${category.name} products at FreshCart with free shipping over 500 EGP.`,
    openGraph: { title: category.name, images: category.image ? [{ url: category.image }] : undefined },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const category = unwrapOne<Category>(await safe(() => getCategory(id), null));
  if (!category) notFound();

  const page = spNum(sp, "page") ?? 1;
  const subcategory = spFirst(sp, "subcategory");
  const sort = spFirst(sp, "sort");

  const [subsRes, productsRes, wishlistIds, compareIds] = await Promise.all([
    safe(() => getSubCategoriesByCategory(id), null),
    safe(() => getProducts({ category: id, subcategory, page, limit: 20, sort: sort || undefined }), null),
    getWishlistIdSet(),
    getCompareIdSet(),
  ]);
  const subcategories = unwrapArray<SubCategory>(subsRes);
  const { items: products, currentPage, totalPages, total } = unwrapList<Product>(productsRes);

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-r from-green-700 to-green-500 text-white">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1 text-sm text-green-100">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <ChevronRight className="size-4" aria-hidden />
            <Link href="/categories" className="hover:underline">
              Categories
            </Link>
            <ChevronRight className="size-4" aria-hidden />
            <span aria-current="page">{category.name}</span>
          </nav>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{category.name}</h1>
          <p className="mt-1 text-green-50">{total} products in this category</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6">
        {subcategories.length > 0 && (
          <nav aria-label="Subcategories" className="mb-6 flex flex-wrap gap-2">
            <Link
              href={`/categories/${category._id}`}
              aria-current={!subcategory ? "page" : undefined}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition",
                !subcategory ? "border-green-600 bg-green-600 text-white" : "border-gray-300 bg-white text-gray-700 hover:border-green-600 hover:text-green-700",
              )}
            >
              All
            </Link>
            {subcategories.map((s) => (
              <Link
                key={s._id}
                href={`/categories/${category._id}?subcategory=${s._id}`}
                aria-current={subcategory === s._id ? "page" : undefined}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium transition",
                  subcategory === s._id
                    ? "border-green-600 bg-green-600 text-white"
                    : "border-gray-300 bg-white text-gray-700 hover:border-green-600 hover:text-green-700",
                )}
              >
                {s.name}
              </Link>
            ))}
          </nav>
        )}

        {products.length === 0 ? (
          <div className="rounded-xl bg-gray-50 p-10 text-center">
            <p className="font-semibold text-gray-900">No products in this category yet</p>
            <Link href="/products" className="mt-4 inline-flex h-10 items-center rounded-lg bg-green-600 px-5 font-semibold text-white hover:bg-green-700">
              Browse all products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} inWishlist={wishlistIds.has(p._id)} inCompare={compareIds.has(p._id)} />
            ))}
          </div>
        )}

        <PaginationLinks basePath={`/categories/${category._id}`} searchParams={sp} currentPage={currentPage} totalPages={totalPages} />
      </section>
    </div>
  );
}
