import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { FilterForm } from "@/components/filter-form";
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
import { getBrands, getCategories, getCategory, getProducts } from "@/lib/server-api";
import type { Brand, Category, Product } from "@/lib/types";

export const metadata: Metadata = {
  title: "All Products",
  description: "Browse all FreshCart products — groceries, fashion, electronics and more, with free shipping over 500 EGP.",
};

const sortOptions = [
  { value: "", label: "Featured" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
  { value: "-ratingsAverage", label: "Top Rated" },
  { value: "-sold", label: "Best Selling" },
  { value: "-createdAt", label: "Newest" },
];

const inputCls =
  "h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none focus:border-green-600";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const page = spNum(sp, "page") ?? 1;
  const category = spFirst(sp, "category");
  const brand = spFirst(sp, "brand");
  const subcategory = spFirst(sp, "subcategory");
  const sort = spFirst(sp, "sort");
  const priceGte = spNum(sp, "priceGte") ?? spNum(sp, "minPrice");
  const priceLte = spNum(sp, "priceLte") ?? spNum(sp, "maxPrice");
  const ratingGte = spNum(sp, "ratingGte") ?? spNum(sp, "ratingsAverage");
  const keyword = spFirst(sp, "keyword") ?? spFirst(sp, "q");

  const [productsRes, categoriesRes, brandsRes, categoryRes, wishlistIds, compareIds] = await Promise.all([
    safe(
      () =>
        getProducts({
          page,
          limit: 20,
          sort: sort || undefined,
          category,
          brand,
          subcategory,
          priceGte,
          priceLte,
          ratingGte,
          keyword,
        }),
      null,
    ),
    safe(() => getCategories(), null),
    safe(() => getBrands(), null),
    category ? safe(() => getCategory(category), null) : Promise.resolve(null),
    getWishlistIdSet(),
    getCompareIdSet(),
  ]);

  const { items: products, currentPage, totalPages, total } = unwrapList<Product>(productsRes);
  const categories = unwrapArray<Category>(categoriesRes);
  const brands = unwrapArray<Brand>(brandsRes);
  const activeCategory = unwrapOne<Category>(categoryRes);
  const heading = activeCategory?.name ?? "All Products";

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-r from-green-700 to-green-500 text-white">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1 text-sm text-green-100">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <ChevronRight className="size-4" aria-hidden />
            <Link href="/products" className="hover:underline">
              Products
            </Link>
            {activeCategory && (
              <>
                <ChevronRight className="size-4" aria-hidden />
                <span aria-current="page">{activeCategory.name}</span>
              </>
            )}
          </nav>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{heading}</h1>
          <p className="mt-1 text-green-50">{total} products available</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6">
        <FilterForm action="/products" ariaLabel="Product filters" className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
          <div>
            <label htmlFor="f-category" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Category
            </label>
            <select id="f-category" name="category" defaultValue={category ?? ""} className={inputCls}>
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-brand" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Brand
            </label>
            <select id="f-brand" name="brand" defaultValue={brand ?? ""} className={inputCls}>
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-min" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Min price
            </label>
            <input id="f-min" type="number" name="priceGte" min={0} defaultValue={priceGte ?? ""} placeholder="0" className={`${inputCls} w-28`} />
          </div>
          <div>
            <label htmlFor="f-max" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Max price
            </label>
            <input id="f-max" type="number" name="priceLte" min={0} defaultValue={priceLte ?? ""} placeholder="Any" className={`${inputCls} w-28`} />
          </div>
          <div>
            <label htmlFor="f-rating" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Min rating
            </label>
            <select id="f-rating" name="ratingGte" defaultValue={ratingGte ? String(ratingGte) : ""} className={inputCls}>
              <option value="">Any rating</option>
              <option value="3">3+ stars</option>
              <option value="4">4+ stars</option>
              <option value="4.5">4.5+ stars</option>
            </select>
          </div>
          <div>
            <label htmlFor="f-sort" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Sort by
            </label>
            <select id="f-sort" name="sort" defaultValue={sort ?? ""} className={inputCls}>
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="h-10 rounded-lg bg-green-600 px-5 text-sm font-semibold text-white transition hover:bg-green-700">
            Apply Filters
          </button>
          <Link href="/products" className="inline-flex h-10 items-center rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:border-green-600 hover:text-green-700">
            Clear
          </Link>
        </FilterForm>

        {products.length === 0 ? (
          <div className="rounded-xl bg-gray-50 p-10 text-center">
            <p className="font-semibold text-gray-900">No products found</p>
            <p className="mt-1 text-sm text-gray-500">Try different filters or browse all products.</p>
            <Link href="/products" className="mt-4 inline-flex h-10 items-center rounded-lg bg-green-600 px-5 font-semibold text-white hover:bg-green-700">
              View all products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} inWishlist={wishlistIds.has(p._id)} inCompare={compareIds.has(p._id)} />
            ))}
          </div>
        )}

        <PaginationLinks basePath="/products" searchParams={sp} currentPage={currentPage} totalPages={totalPages} />
      </section>
    </div>
  );
}
