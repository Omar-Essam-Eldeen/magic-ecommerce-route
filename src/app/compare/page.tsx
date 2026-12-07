import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, GitCompareArrows, ShoppingCart, Trash2 } from "lucide-react";
import { addToCartAction, clearCompareAction, toggleCompareAction } from "@/app/actions";
import { Stars } from "@/components/stars";
import { safe, unwrapOne } from "@/components/catalog-helpers";
import { discountPercent, finalPrice, formatEGP } from "@/lib/format";
import { getProduct } from "@/lib/server-api";
import { getCompareIds } from "@/lib/session";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Compare Products",
  description: "Compare FreshCart products side by side — price, rating, brand and stock.",
};

export default async function ComparePage() {
  const ids = await safe(() => getCompareIds(), [] as string[]);
  const results = await Promise.all(ids.slice(0, 4).map((id) => safe(() => getProduct(id), null)));
  const products = results.map((r) => unwrapOne<Product>(r)).filter((p): p is Product => Boolean(p));

  const rows: { label: string; render: (p: Product) => React.ReactNode }[] = [
    {
      label: "Price",
      render: (p) => (
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-bold text-green-700">{formatEGP(finalPrice(p))}</span>
          {discountPercent(p.price, p.priceAfterDiscount) !== null && (
            <span className="text-sm text-gray-400 line-through">{formatEGP(p.price)}</span>
          )}
        </span>
      ),
    },
    {
      label: "Discount",
      render: (p) => {
        const off = discountPercent(p.price, p.priceAfterDiscount);
        return off !== null ? <span className="font-bold text-red-600">-{off}%</span> : "—";
      },
    },
    {
      label: "Rating",
      render: (p) => (
        <span className="inline-flex items-center gap-1.5">
          <Stars value={p.ratingsAverage} /> {p.ratingsAverage} ({p.ratingsQuantity})
        </span>
      ),
    },
    { label: "Brand", render: (p) => p.brand?.name ?? "—" },
    { label: "Category", render: (p) => p.category?.name ?? "—" },
    {
      label: "Stock",
      render: (p) =>
        p.quantity > 0 ? (
          <span className="font-medium text-green-700">In stock ({p.quantity})</span>
        ) : (
          <span className="font-medium text-red-600">Out of stock</span>
        ),
    },
    { label: "Sold", render: (p) => String(p.sold) },
  ];

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1 text-sm text-gray-500">
          <Link href="/" className="hover:text-green-700">
            Home
          </Link>
          <ChevronRight className="size-4" aria-hidden />
          <span aria-current="page">Compare</span>
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-2 text-3xl font-extrabold text-gray-900">
            <GitCompareArrows className="size-7 text-green-600" /> Compare Products
          </h1>
          {products.length > 0 && (
            <form action={clearCompareAction}>
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                <Trash2 className="size-4" /> Clear all
              </button>
            </form>
          )}
        </div>
        <p className="mt-1 text-gray-500">Compare up to 4 products side by side.</p>

        {products.length === 0 ? (
          <div className="mt-8 rounded-xl bg-gray-50 p-10 text-center">
            <p className="font-semibold text-gray-900">No products to compare yet</p>
            <p className="mt-1 text-sm text-gray-500">Use the compare icon on any product card to add it here.</p>
            <Link href="/products" className="mt-4 inline-flex h-10 items-center rounded-lg bg-green-600 px-5 font-semibold text-white hover:bg-green-700">
              Browse products
            </Link>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <caption className="sr-only">Product comparison table</caption>
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th scope="col" className="w-36 p-4 text-left font-semibold text-gray-500">
                    Product
                  </th>
                  {products.map((p) => (
                    <th key={p._id} scope="col" className="p-4 text-left align-top">
                      <span className="relative mb-2 block aspect-square w-full max-w-44 overflow-hidden rounded-lg bg-white">
                        <Link href={`/products/${p._id}`} aria-label={p.title} className="relative block h-full">
                          <Image src={p.imageCover} alt={p.title} fill sizes="176px" className="object-cover" />
                        </Link>
                      </span>
                      <Link href={`/products/${p._id}`} className="line-clamp-2 font-semibold text-gray-900 hover:text-green-700">
                        {p.title}
                      </Link>
                      <span className="mt-2 flex flex-wrap gap-2">
                        <form action={addToCartAction}>
                          <input type="hidden" name="productId" value={p._id} />
                          <input type="hidden" name="count" value="1" />
                          <button
                            type="submit"
                            disabled={p.quantity <= 0}
                            className={cn(
                              "inline-flex h-9 items-center gap-1.5 rounded-lg bg-green-600 px-3 text-sm font-semibold text-white transition hover:bg-green-700",
                              p.quantity <= 0 && "cursor-not-allowed bg-gray-300",
                            )}
                          >
                            <ShoppingCart className="size-4" /> Add to Cart
                          </button>
                        </form>
                        <form action={toggleCompareAction.bind(null, p._id)}>
                          <button
                            type="submit"
                            aria-label={`Remove ${p.title} from compare`}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 transition hover:border-red-300 hover:text-red-600"
                          >
                            <Trash2 className="size-4" /> Remove
                          </button>
                        </form>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={row.label} className={cn(i % 2 === 1 && "bg-gray-50")}>
                    <th scope="row" className="p-4 text-left font-semibold text-gray-600">
                      {row.label}
                    </th>
                    {products.map((p) => (
                      <td key={p._id} className="p-4 text-gray-800">
                        {row.render(p)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
