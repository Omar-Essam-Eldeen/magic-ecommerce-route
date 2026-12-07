import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgePercent, Headset, RotateCcw, ShieldCheck, Smartphone, Truck } from "lucide-react";
import { HeroSwiper, type HeroSlide } from "@/components/hero-swiper";
import { NewsletterForm } from "@/components/newsletter-form";
import { ProductCard } from "@/components/product-card";
import { getCompareIdSet, getWishlistIdSet, safe, unwrapArray, unwrapList } from "@/components/catalog-helpers";
import { getCategories, getProducts } from "@/lib/server-api";
import type { Category, Product } from "@/lib/types";

export const metadata: Metadata = {
  title: "FreshCart — Fresh products delivered to your door",
  description:
    "Shop groceries, fashion and electronics with free shipping on orders over 500 EGP. Secure payment, easy returns, 24/7 support.",
  openGraph: {
    title: "FreshCart — Fresh products delivered to your door",
    description: "Quality products, fast delivery, easy returns.",
    type: "website",
  },
};

const trustItems = [
  { icon: Truck, title: "Free Shipping", text: "On orders over 500 EGP" },
  { icon: RotateCcw, title: "Easy Returns", text: "14-day return policy" },
  { icon: ShieldCheck, title: "Secure Payment", text: "100% secure checkout" },
  { icon: Headset, title: "24/7 Support", text: "Contact us anytime" },
];

export default async function HomePage() {
  const [categoriesRes, productsRes, wishlistIds, compareIds] = await Promise.all([
    safe(() => getCategories(), null),
    safe(() => getProducts({ limit: 40 }), null),
    getWishlistIdSet(),
    getCompareIdSet(),
  ]);
  const categories = unwrapArray<Category>(categoriesRes);
  const { items: products } = unwrapList<Product>(productsRes);

  const slides: HeroSlide[] = [
    {
      image: "/images/home-slider-1.png",
      title: "Fresh Products Delivered to your Door",
      subtitle: "Get 20% off your first order with code FRESH25",
      ctaLabel: "Shop Now",
      ctaHref: "/products",
    },
    {
      image: "/images/home-slider-1.png",
      title: "Premium Quality Guaranteed",
      subtitle: "Fresh from farm to your table, sourced from trusted suppliers",
      ctaLabel: "Browse Categories",
      ctaHref: "/categories",
    },
    {
      image: "/images/home-slider-1.png",
      title: "Fast & Free Delivery",
      subtitle: "Same day delivery available in most areas",
      ctaLabel: "View Deals",
      ctaHref: "/deals",
    },
  ];

  return (
    <div className="bg-white">
      <section aria-label="Promotions">
        <HeroSwiper slides={slides} />
      </section>

      <section aria-label="Shopping benefits" className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {trustItems.map((item) => (
            <div key={item.title} className="flex items-center gap-3 rounded-xl bg-green-50 px-4 py-3">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
                <item.icon className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-bold text-gray-900">{item.title}</span>
                <span className="block text-xs text-gray-500">{item.text}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {categories.length > 0 && (
        <section aria-labelledby="shop-by-category" className="mx-auto max-w-7xl px-4 py-4">
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 id="shop-by-category" className="text-2xl font-extrabold text-gray-900">
              Shop By Category
            </h2>
            <Link href="/categories" className="inline-flex shrink-0 items-center gap-1 font-semibold text-green-700 hover:underline">
              View all <ArrowRight className="size-4" />
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((c) => (
              <li key={c._id}>
                <Link
                  href={`/categories/${c._id}`}
                  className="group flex flex-col items-center gap-2 rounded-xl border border-gray-200 bg-white px-2 py-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-green-400 hover:shadow-md"
                >
                  <span className="relative size-20 overflow-hidden rounded-full border-2 border-green-100 bg-gray-50 transition group-hover:border-green-500">
                    <Image src={c.image} alt="" fill sizes="80px" className="object-cover" />
                  </span>
                  <span className="text-sm font-medium text-gray-800 group-hover:text-green-700">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label="Special offers" className="mx-auto grid max-w-7xl gap-4 px-4 py-4 md:grid-cols-2">
        <Link
          href="/deals"
          className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-green-700 to-green-500 p-6 text-white shadow"
        >
          <BadgePercent className="absolute -right-4 -top-4 size-32 text-white/15" aria-hidden />
          <p className="text-sm font-semibold uppercase tracking-wide text-green-100">Deal of the Day</p>
          <h3 className="mt-1 text-2xl font-extrabold">Fresh Organic Fruits</h3>
          <p className="mt-1 text-green-50">Get up to 40% off on selected organic fruits</p>
          <p className="mt-2 text-xl font-extrabold">
            40% OFF <span className="text-sm font-semibold text-green-100">Use code: ORGANIC40</span>
          </p>
          <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-green-700 shadow transition group-hover:bg-green-50">
            Shop Now <ArrowRight className="size-4" />
          </span>
        </Link>
        <Link
          href="/products"
          className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-600 to-rose-500 p-6 text-white shadow"
        >
          <BadgePercent className="absolute -right-4 -top-4 size-32 text-white/15" aria-hidden />
          <p className="text-sm font-semibold uppercase tracking-wide text-orange-100">New Arrivals</p>
          <h3 className="mt-1 text-2xl font-extrabold">Exotic Vegetables</h3>
          <p className="mt-1 text-orange-50">Discover our latest collection of premium vegetables</p>
          <p className="mt-2 text-xl font-extrabold">
            25% OFF <span className="text-sm font-semibold text-orange-100">Use code: FRESH25</span>
          </p>
          <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-orange-600 shadow transition group-hover:bg-orange-50">
            Explore Now <ArrowRight className="size-4" />
          </span>
        </Link>
      </section>

      <section aria-labelledby="featured-products" className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 id="featured-products" className="text-2xl font-extrabold text-gray-900">
            Featured Products
          </h2>
          <Link href="/products" className="inline-flex shrink-0 items-center gap-1 font-semibold text-green-700 hover:underline">
            View all products <ArrowRight className="size-4" />
          </Link>
        </div>
        {products.length === 0 ? (
          <p className="rounded-xl bg-gray-50 p-8 text-center text-gray-500">
            Products are temporarily unavailable. Please try again shortly.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} inWishlist={wishlistIds.has(p._id)} inCompare={compareIds.has(p._id)} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="app-promo" className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex flex-col items-center gap-6 rounded-2xl bg-green-50 p-8 text-center sm:flex-row sm:text-left">
          <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-2xl bg-green-600 text-white">
            <Smartphone className="size-8" />
          </span>
          <div className="flex-1">
            <h2 id="app-promo" className="text-xl font-extrabold text-gray-900">
              Shop faster with the FreshCart app
            </h2>
            <p className="mt-1 text-gray-600">Track orders, save favorites and check out in seconds — anywhere, anytime.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="https://www.apple.com/app-store/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center rounded-xl bg-gray-900 px-5 font-semibold text-white transition hover:bg-gray-800"
            >
              App Store
            </a>
            <a
              href="https://play.google.com/store"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center rounded-xl bg-gray-900 px-5 font-semibold text-white transition hover:bg-gray-800"
            >
              Google Play
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="newsletter" className="mx-auto max-w-7xl px-4 py-6">
        <div className="rounded-2xl bg-gradient-to-r from-green-700 to-green-500 px-6 py-10 text-center text-white">
          <h2 id="newsletter" className="text-2xl font-extrabold">
            Join our newsletter
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-green-50">
            Get fresh deals, new arrivals and exclusive offers delivered to your inbox every week.
          </p>
          <div className="mt-6">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
