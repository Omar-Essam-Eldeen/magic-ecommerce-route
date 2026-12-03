import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, LayoutGrid, List, Search } from "lucide-react";
import { FilterForm } from "@/components/filter-form";
import { PaginationLinks } from "@/components/pagination-links";
import { ProductCard } from "@/components/product-card";
import {
  buildHref,
  getCompareIdSet,
  getWishlistIdSet,
  safe,
  spAll,
  spFirst,
  spNum,
  unwrapArray,
  unwrapList,
  type SearchParams,
} from "@/components/catalog-helpers";
import { finalPrice } from "@/lib/format";
import { getBrands, getCategories, getProducts } from "@/lib/server-api";
import type { Brand, Category, Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Search",
  description: "Search FreshCart products by name, category, brand and price.",
};

const PAGE_SIZE = 20;

const priceChips = [
  { label: "Under 100 EGP", min: undefined, max: 100 },
  { label: "100 – 500 EGP", min: 100, max: 500 },
  { label: "500 – 1,000 EGP", min: 500, max: 1000 },
  { label: "Over 1,000 EGP", min: 1000, max: undefined },
] as const;

const sortOptions = [
  { value: "", label: "Featured" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
  { value: "-ratingsAverage", label: "Top Rated" },
  { value: "-sold", label: "Best Selling" },
  { value: "-createdAt", label: "Newest" },
];

function sortProducts(items: Product[], sort?: string): Product[] {
  const arr = [...items];
  switch (sort) {
    case "price":
      return arr.sort((a, b) => finalPrice(a) - finalPrice(b));
    case "-price":
      return arr.sort((a, b) => finalPrice(b) - finalPrice(a));
    case "-ratingsAverage":
      return arr.sort((a, b) => b.ratingsAverage - a.ratingsAverage);
    case "-sold":
      return arr.sort((a, b) => b.sold - a.sold);
    case "-createdAt":
      return arr.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
    default:
      return arr;
  }
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const keyword = (spFirst(sp, "keyword") ?? spFirst(sp, "q") ?? "").trim();
  const categoryIds = spAll(sp, "category");
  const brandIds = spAll(sp, "brand");
  const priceGte = spNum(sp, "priceGte") ?? spNum(sp, "minPrice");
  const priceLte = spNum(sp, "priceLte") ?? spNum(sp, "maxPrice");
  const ratingGte = spNum(sp, "ratingGte");
  const sort = spFirst(sp, "sort");
  const view = spFirst(sp, "view") === "list" ? "list" : "grid";
  const page = spNum(sp, "page") ?? 1;

  const multiSelect = categoryIds.length > 1 || brandIds.length > 1;

  const [categoriesRes, brandsRes, wishlistIds, compareIds] = await Promise.all([
    safe(() => getCategories(), null),
    safe(() => getBrands(), null),
    getWishlistIdSet(),
    getCompareIdSet(),
  ]);
  const categories = unwrapArray<Category>(categoriesRes);
  const brands = unwrapArray<Brand>(brandsRes);

  let products: Product[] = [];
  let currentPage = 1;
  let totalPages = 1;
  let total = 0;

  if (multiSelect) {
    // API accepts one category/brand at a time — fetch a wide set and filter in memory.
    const res = await safe(() => getProducts({ limit: 100, keyword: keyword || undefined }), null);
    let items = unwrapList<Product>(res).items;
    if (categoryIds.length) items = items.filter((p) => p.category && categoryIds.includes(p.category._id));
    if (brandIds.length) items = items.filter((p) => p.brand && brandIds.includes(p.brand._id));
    if (priceGte !== undefined) items = items.filter((p) => finalPrice(p) >= priceGte);
    if (priceLte !== undefined) items = items.filter((p) => finalPrice(p) <= priceLte);
    if (ratingGte !== undefined) items = items.filter((p) => p.ratingsAverage >= ratingGte);
    items = sortProducts(items, sort);
    total = items.length;
    totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    currentPage = Math.min(page, totalPages);
    products = items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  } else {
    const res = await safe(
      () =>
        getProducts({
          page,
          limit: PAGE_SIZE,
          keyword: keyword || undefined,
          category: categoryIds[0],
          brand: brandIds[0],
          priceGte,
          priceLte,
          ratingGte,
          sort: sort || undefined,
        }),
      null,
    );
    const list = unwrapList<Product>(res);
    products = list.items;
    currentPage = list.currentPage;
    totalPages = list.totalPages;
    total = list.total;
  }

  const checkboxCls = "size-4 rounded border-gray-300 accent-green-600";
  const inputCls = "h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-green-600";

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1 text-sm text-gray-500">
          <Link href="/" className="hover:text-green-700">
            Home
          </Link>
          <ChevronRight className="size-4" aria-hidden />
          <span aria-current="page">Search</span>
        </nav>
        <h1 className="text-3xl font-extrabold text-gray-900">
          {keyword ? (
            <>
              Results for <span className="text-green-700">“{keyword}”</span>
            </>
          ) : (
            "Search Products"
          )}
        </h1>
        <p className="mt-1 text-gray-500">{total} products found</p>

        <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside aria-label="Search filters">
            <FilterForm action="/search" ariaLabel="Search filters" autoSubmit={false} className="space-y-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div>
                <label htmlFor="s-keyword" className="mb-1 block text-sm font-semibold text-gray-900">
                  Keyword
                </label>
                <div className="flex overflow-hidden rounded-lg border border-gray-300 bg-white focus-within:border-green-600">
                  <input id="s-keyword" type="search" name="keyword" defaultValue={keyword} placeholder="Search products…" className="min-w-0 flex-1 px-3 py-2 text-sm outline-none" />
                  <button type="submit" aria-label="Search" className="bg-green-600 px-3 text-white hover:bg-green-700">
                    <Search className="size-4" />
                  </button>
                </div>
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-gray-900">Categories</legend>
                <ul className="space-y-1.5">
                  {categories.map((c) => (
                    <li key={c._id}>
                      <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700 hover:text-green-700">
                        <input type="checkbox" name="category" value={c._id} defaultChecked={categoryIds.includes(c._id)} className={checkboxCls} />
                        {c.name}
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>

              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-gray-900">Brands</legend>
                <ul className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                  {brands.map((b) => (
                    <li key={b._id}>
                      <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700 hover:text-green-700">
                        <input type="checkbox" name="brand" value={b._id} defaultChecked={brandIds.includes(b._id)} className={checkboxCls} />
                        {b.name}
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>

              <div>
                <span className="mb-2 block text-sm font-semibold text-gray-900">Price range</span>
                <div className="flex items-center gap-2">
                  <label htmlFor="s-min" className="sr-only">
                    Minimum price
                  </label>
                  <input id="s-min" type="number" name="priceGte" min={0} defaultValue={priceGte ?? ""} placeholder="Min" className={inputCls} />
                  <span aria-hidden className="text-gray-400">
                    –
                  </span>
                  <label htmlFor="s-max" className="sr-only">
                    Maximum price
                  </label>
                  <input id="s-max" type="number" name="priceLte" min={0} defaultValue={priceLte ?? ""} placeholder="Max" className={inputCls} />
                </div>
                <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Quick price ranges">
                  {priceChips.map((chip) => (
                    <li key={chip.label}>
                      <Link
                        href={buildHref("/search", sp, { priceGte: chip.min, priceLte: chip.max, page: 1 })}
                        className={cn(
                          "inline-block rounded-full border px-2.5 py-1 text-xs font-medium transition",
                          priceGte === chip.min && priceLte === chip.max
                            ? "border-green-600 bg-green-600 text-white"
                            : "border-gray-300 bg-white text-gray-700 hover:border-green-600 hover:text-green-700",
                        )}
                      >
                        {chip.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <label htmlFor="s-rating" className="mb-1 block text-sm font-semibold text-gray-900">
                  Minimum rating
                </label>
                <select id="s-rating" name="ratingGte" defaultValue={ratingGte ? String(ratingGte) : ""} className={inputCls}>
                  <option value="">Any rating</option>
                  <option value="3">3+ stars</option>
                  <option value="4">4+ stars</option>
                  <option value="4.5">4.5+ stars</option>
                </select>
              </div>

              <button type="submit" className="h-10 w-full rounded-lg bg-green-600 text-sm font-semibold text-white transition hover:bg-green-700">
                Apply Filters
              </button>
              <Link href="/search" className="block text-center text-sm font-medium text-gray-600 hover:text-green-700">
                Clear all filters
              </Link>
            </FilterForm>
          </aside>

          <section aria-label="Search results">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <FilterForm action="/search" ariaLabel="Sort results" className="flex items-center gap-2">
                {keyword && <input type="hidden" name="keyword" value={keyword} />}
                {categoryIds.map((id) => (
                  <input key={`c-${id}`} type="hidden" name="category" value={id} />
                ))}
                {brandIds.map((id) => (
                  <input key={`b-${id}`} type="hidden" name="brand" value={id} />
                ))}
                {priceGte !== undefined && <input type="hidden" name="priceGte" value={priceGte} />}
                {priceLte !== undefined && <input type="hidden" name="priceLte" value={priceLte} />}
                {ratingGte !== undefined && <input type="hidden" name="ratingGte" value={ratingGte} />}
                <input type="hidden" name="view" value={view} />
                <label htmlFor="s-sort" className="text-sm font-medium text-gray-700">
                  Sort by
                </label>
                <select id="s-sort" name="sort" defaultValue={sort ?? ""} className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:border-green-600">
                  {sortOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </FilterForm>

              <div className="flex overflow-hidden rounded-lg border border-gray-300" role="group" aria-label="View mode">
                <Link
                  href={buildHref("/search", sp, { view: "grid" })}
                  aria-label="Grid view"
                  aria-current={view === "grid" ? "true" : undefined}
                  className={cn("inline-flex size-10 items-center justify-center", view === "grid" ? "bg-green-600 text-white" : "bg-white text-gray-600 hover:text-green-700")}
                >
                  <LayoutGrid className="size-4" />
                </Link>
                <Link
                  href={buildHref("/search", sp, { view: "list" })}
                  aria-label="List view"
                  aria-current={view === "list" ? "true" : undefined}
                  className={cn("inline-flex size-10 items-center justify-center", view === "list" ? "bg-green-600 text-white" : "bg-white text-gray-600 hover:text-green-700")}
                >
                  <List className="size-4" />
                </Link>
              </div>
            </div>

            {products.length === 0 ? (
              <div className="rounded-xl bg-gray-50 p-10 text-center">
                <p className="font-semibold text-gray-900">No products match your search</p>
                <p className="mt-1 text-sm text-gray-500">Try a different keyword or clear the filters.</p>
                <Link href="/products" className="mt-4 inline-flex h-10 items-center rounded-lg bg-green-600 px-5 font-semibold text-white hover:bg-green-700">
                  Browse all products
                </Link>
              </div>
            ) : view === "list" ? (
              <div className="space-y-3">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} layout="list" inWishlist={wishlistIds.has(p._id)} inCompare={compareIds.has(p._id)} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} inWishlist={wishlistIds.has(p._id)} inCompare={compareIds.has(p._id)} />
                ))}
              </div>
            )}

            <PaginationLinks basePath="/search" searchParams={sp} currentPage={currentPage} totalPages={totalPages} />
          </section>
        </div>
      </div>
    </div>
  );
}
