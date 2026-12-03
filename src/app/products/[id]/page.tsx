import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, GitCompareArrows, Heart, RotateCcw, ShieldCheck, ShoppingCart, Trash2, Truck, Zap } from "lucide-react";
import {
  addToCartAction,
  deleteReviewAction,
  toggleCompareAction,
  toggleWishlistAction,
} from "@/app/actions";
import { ProductCard } from "@/components/product-card";
import { QtyStepper } from "@/components/qty-stepper";
import { EditReviewForm, ReviewForm } from "@/components/review-form";
import { ShareButton } from "@/components/share-button";
import { Stars } from "@/components/stars";
import {
  buildHref,
  getCompareIdSet,
  getWishlistIdSet,
  safe,
  spFirst,
  spNum,
  unwrapArray,
  unwrapList,
  unwrapOne,
  userIdOf,
  type SearchParams,
} from "@/components/catalog-helpers";
import { discountPercent, finalPrice, formatEGP } from "@/lib/format";
import { getProduct, getProductReviews, getProducts } from "@/lib/server-api";
import { getSession } from "@/lib/session";
import type { Product, Review } from "@/lib/types";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = unwrapOne<Product>(await safe(() => getProduct(id), null));
  if (!product) return { title: "Product" };
  return {
    title: product.title,
    description: product.description?.slice(0, 160),
    openGraph: {
      title: product.title,
      description: product.description?.slice(0, 160),
      images: product.imageCover ? [{ url: product.imageCover }] : undefined,
      type: "website",
    },
  };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const product = unwrapOne<Product>(await safe(() => getProduct(id), null));
  if (!product) notFound();

  const [reviewsRes, relatedRes, session, wishlistIds, compareIds] = await Promise.all([
    safe(() => getProductReviews(id), null),
    safe(() => getProducts({ category: product.category?._id, limit: 6 }), null),
    safe(() => getSession(), null),
    getWishlistIdSet(),
    getCompareIdSet(),
  ]);
  const reviews = unwrapArray<Review>(reviewsRes);
  const related = unwrapList<Product>(relatedRes).items.filter((p) => p._id !== product._id).slice(0, 5);
  const sessionUserId = userIdOf(session?.user);
  const inWishlist = wishlistIds.has(product._id);
  const inCompare = compareIds.has(product._id);
  const off = discountPercent(product.price, product.priceAfterDiscount);
  const outOfStock = product.quantity <= 0;

  const gallery = product.images?.length ? product.images : [product.imageCover];
  const imgIdx = Math.min(Math.max(spNum(sp, "img") ?? 0, 0), gallery.length - 1);
  const mainImage = gallery[imgIdx] ?? product.imageCover;
  const tab = spFirst(sp, "tab") ?? "details";

  const breakdown = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((r) => Math.round(r.rating) === stars).length,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.imageCover,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    category: product.category?.name,
    aggregateRating:
      product.ratingsQuantity > 0
        ? { "@type": "AggregateRating", ratingValue: product.ratingsAverage, reviewCount: product.ratingsQuantity }
        : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "EGP",
      price: finalPrice(product),
      availability: outOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
    },
  };

  const tabLink = (key: string, label: string) => (
    <Link
      key={key}
      href={buildHref(`/products/${product._id}`, sp, { tab: key })}
      aria-current={tab === key ? "page" : undefined}
      className={cn(
        "border-b-2 px-4 py-2.5 text-sm font-semibold transition",
        tab === key ? "border-green-600 text-green-700" : "border-transparent text-gray-500 hover:text-gray-900",
      )}
    >
      {label}
    </Link>
  );

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-7xl px-4 py-6">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1 text-sm text-gray-500">
          <Link href="/" className="hover:text-green-700">
            Home
          </Link>
          <ChevronRight className="size-4" aria-hidden />
          <Link href="/products" className="hover:text-green-700">
            Products
          </Link>
          {product.category && (
            <>
              <ChevronRight className="size-4" aria-hidden />
              <Link href={`/categories/${product.category._id}`} className="hover:text-green-700">
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="size-4" aria-hidden />
          <span aria-current="page" className="max-w-64 truncate font-medium text-gray-900">
            {product.title}
          </span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          <section aria-label="Product images">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
              <Image src={mainImage} alt={product.title} fill priority sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
              {off !== null && (
                <span className="absolute left-3 top-3 rounded bg-red-500 px-2.5 py-1 text-sm font-bold text-white">-{off}%</span>
              )}
            </div>
            {gallery.length > 1 && (
              <ul className="mt-3 flex gap-3 overflow-x-auto pb-1" aria-label="Product thumbnails">
                {gallery.map((img, i) => (
                  <li key={`${img}-${i}`} className="shrink-0">
                    <Link
                      href={buildHref(`/products/${product._id}`, sp, { img: i })}
                      aria-label={`View image ${i + 1} of ${product.title}`}
                      aria-current={i === imgIdx ? "true" : undefined}
                      className={cn(
                        "relative block size-20 overflow-hidden rounded-xl border-2 bg-gray-50 transition",
                        i === imgIdx ? "border-green-600" : "border-gray-200 hover:border-green-400",
                      )}
                    >
                      <Image src={img} alt="" fill sizes="80px" className="object-cover" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-label="Product details">
            <p className="text-sm font-medium text-gray-500">
              {product.category?.name}
              {product.brand && (
                <>
                  {" · "}
                  <Link href={`/brands/${product.brand._id}`} className="text-green-700 hover:underline">
                    {product.brand.name}
                  </Link>
                </>
              )}
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-gray-900">{product.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-500">
              <Stars value={product.ratingsAverage} size={16} />
              <span className="font-semibold text-gray-900">{product.ratingsAverage}</span> ({product.ratingsQuantity} reviews)
              <span aria-hidden>·</span> {product.sold} sold
            </p>

            <p className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-green-700">{formatEGP(finalPrice(product))}</span>
              {off !== null && (
                <>
                  <span className="text-lg text-gray-400 line-through">{formatEGP(product.price)}</span>
                  <span className="rounded bg-red-50 px-2 py-0.5 text-sm font-bold text-red-600">Save {off}%</span>
                </>
              )}
            </p>
            <p className={cn("mt-2 text-sm font-medium", outOfStock ? "text-red-600" : "text-green-700")}>
              {outOfStock ? "Out of stock" : `In stock (${product.quantity} available)`}
            </p>

            <p className="mt-4 leading-relaxed text-gray-600">{product.description}</p>

            <form action={addToCartAction} className="mt-6 flex flex-wrap items-center gap-3">
              <input type="hidden" name="productId" value={product._id} />
              <QtyStepper max={Math.max(product.quantity, 1)} />
              <button
                type="submit"
                disabled={outOfStock}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-6 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300 sm:flex-none"
              >
                <ShoppingCart className="size-4" /> Add to Cart
              </button>
            </form>
            <form action={addToCartAction} className="mt-3">
              <input type="hidden" name="productId" value={product._id} />
              <input type="hidden" name="count" value="1" />
              <input type="hidden" name="redirect" value="/checkout" />
              <button
                type="submit"
                disabled={outOfStock}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border-2 border-green-600 px-6 font-semibold text-green-700 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400 sm:w-auto"
              >
                <Zap className="size-4" /> Buy Now
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <form action={toggleWishlistAction.bind(null, product._id)}>
                <button
                  type="submit"
                  aria-pressed={inWishlist}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition",
                    inWishlist
                      ? "border-red-300 bg-red-50 text-red-600"
                      : "border-gray-300 bg-white text-gray-700 hover:border-red-300 hover:text-red-600",
                  )}
                >
                  <Heart className={cn("size-4", inWishlist && "fill-red-500 text-red-500")} />
                  {inWishlist ? "In Wishlist" : "Add to Wishlist"}
                </button>
              </form>
              <form action={toggleCompareAction.bind(null, product._id)}>
                <button
                  type="submit"
                  aria-pressed={inCompare}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition",
                    inCompare
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-gray-300 bg-white text-gray-700 hover:border-green-500 hover:text-green-700",
                  )}
                >
                  <GitCompareArrows className="size-4" /> {inCompare ? "In Compare" : "Compare"}
                </button>
              </form>
              <ShareButton title={product.title} text={product.description} />
            </div>

            <ul className="mt-6 space-y-2 rounded-xl bg-green-50 p-4 text-sm text-gray-700">
              <li className="flex items-center gap-2">
                <Truck className="size-4 text-green-700" /> Free shipping on orders over 500 EGP
              </li>
              <li className="flex items-center gap-2">
                <RotateCcw className="size-4 text-green-700" /> 14-day easy returns — see our{" "}
                <Link href="/returns" className="font-medium text-green-700 hover:underline">
                  returns policy
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-green-700" /> Secure checkout, cash or card
              </li>
            </ul>
          </section>
        </div>

        <section className="mt-12" aria-label="More about this product">
          <div role="tablist" aria-label="Product information" className="flex border-b border-gray-200">
            {tabLink("details", "Details")}
            {tabLink("reviews", `Reviews (${reviews.length})`)}
            {tabLink("shipping", "Shipping & Returns")}
          </div>

          {tab === "details" && (
            <div className="py-6">
              <h2 className="text-lg font-bold text-gray-900">Product details</h2>
              <p className="mt-2 max-w-3xl leading-relaxed text-gray-600">{product.description}</p>
              <dl className="mt-4 grid max-w-3xl grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                <div className="rounded-lg bg-gray-50 p-3">
                  <dt className="text-gray-500">Category</dt>
                  <dd className="font-semibold text-gray-900">{product.category?.name ?? "—"}</dd>
                </div>
                <div className="rounded-lg bg-gray-50 p-3">
                  <dt className="text-gray-500">Brand</dt>
                  <dd className="font-semibold text-gray-900">{product.brand?.name ?? "—"}</dd>
                </div>
                <div className="rounded-lg bg-gray-50 p-3">
                  <dt className="text-gray-500">Availability</dt>
                  <dd className="font-semibold text-gray-900">{outOfStock ? "Out of stock" : `${product.quantity} in stock`}</dd>
                </div>
                <div className="rounded-lg bg-gray-50 p-3">
                  <dt className="text-gray-500">Sold</dt>
                  <dd className="font-semibold text-gray-900">{product.sold}</dd>
                </div>
                <div className="rounded-lg bg-gray-50 p-3">
                  <dt className="text-gray-500">Rating</dt>
                  <dd className="font-semibold text-gray-900">
                    {product.ratingsAverage} / 5 ({product.ratingsQuantity})
                  </dd>
                </div>
                {product.subcategory?.length > 0 && (
                  <div className="rounded-lg bg-gray-50 p-3">
                    <dt className="text-gray-500">Subcategory</dt>
                    <dd className="font-semibold text-gray-900">{product.subcategory.map((s) => s.name).join(", ")}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          {tab === "reviews" && (
            <div className="grid gap-8 py-6 lg:grid-cols-[280px_1fr]">
              <aside aria-label="Rating breakdown" className="h-fit rounded-xl border border-gray-200 bg-gray-50 p-4">
                <p className="text-4xl font-extrabold text-gray-900">{product.ratingsAverage}</p>
                <Stars value={product.ratingsAverage} size={18} className="mt-1" />
                <p className="mt-1 text-sm text-gray-500">{product.ratingsQuantity} ratings · {reviews.length} written reviews</p>
                <ul className="mt-4 space-y-1.5">
                  {breakdown.map(({ stars, count }) => (
                    <li key={stars} className="flex items-center gap-2 text-sm">
                      <span className="w-6 text-gray-600">{stars}★</span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200" aria-hidden>
                        <span
                          className="block h-full bg-amber-400"
                          style={{ width: reviews.length ? `${(count / reviews.length) * 100}%` : "0%" }}
                        />
                      </span>
                      <span className="w-8 text-right text-gray-500">{count}</span>
                    </li>
                  ))}
                </ul>
              </aside>

              <div className="space-y-4">
                {session ? (
                  <ReviewForm productId={product._id} />
                ) : (
                  <p className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                    <Link href={`/login?callbackUrl=/products/${product._id}`} className="font-semibold text-green-700 hover:underline">
                      Sign in
                    </Link>{" "}
                    to write a review.
                  </p>
                )}
                {reviews.length === 0 ? (
                  <p className="rounded-xl bg-gray-50 p-6 text-center text-gray-500">No reviews yet. Be the first to review this product.</p>
                ) : (
                  <ul className="space-y-3">
                    {reviews.map((r) => {
                      const own = sessionUserId !== undefined && r.user?._id === sessionUserId;
                      return (
                        <li key={r._id} className="rounded-xl border border-gray-200 bg-white p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-gray-900">{r.user?.name ?? "Customer"}</span>
                            <time dateTime={r.createdAt} className="text-xs text-gray-400">
                              {new Date(r.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                            </time>
                          </div>
                          <Stars value={r.rating} className="mt-1" />
                          <p className="mt-2 text-sm leading-relaxed text-gray-700">{r.review}</p>
                          {own && (
                            <div className="mt-2 flex items-start gap-4">
                              <EditReviewForm review={r} />
                              <form action={deleteReviewAction.bind(null, r._id)}>
                                <button
                                  type="submit"
                                  className="inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:underline"
                                >
                                  <Trash2 className="size-3.5" /> Delete
                                </button>
                              </form>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}

          {tab === "shipping" && (
            <div className="max-w-3xl space-y-3 py-6 text-gray-600">
              <h2 className="text-lg font-bold text-gray-900">Shipping & returns</h2>
              <p>Free shipping on orders over 500 EGP. Same-day delivery is available in most areas for orders placed before noon.</p>
              <p>
                Not happy with your order? Return it within 14 days for a full refund. Read the full{" "}
                <Link href="/shipping" className="font-medium text-green-700 hover:underline">
                  shipping info
                </Link>{" "}
                and{" "}
                <Link href="/returns" className="font-medium text-green-700 hover:underline">
                  returns policy
                </Link>
                .
              </p>
            </div>
          )}
        </section>

        {related.length > 0 && (
          <section aria-labelledby="related-products" className="mt-8">
            <h2 id="related-products" className="mb-5 text-2xl font-extrabold text-gray-900">
              Related Products
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {related.map((p) => (
                <ProductCard key={p._id} product={p} inWishlist={wishlistIds.has(p._id)} inCompare={compareIds.has(p._id)} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
