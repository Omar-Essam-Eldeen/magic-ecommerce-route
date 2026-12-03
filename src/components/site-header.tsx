import Image from "next/image";
import Link from "next/link";
import { Gift, Headset, Heart, Mail, Phone, Search, ShoppingCart, Truck, User, UserPlus } from "lucide-react";
import { CategoriesMenu } from "@/components/categories-menu";
import { MobileMenu } from "@/components/mobile-menu";
import { UserMenu } from "@/components/user-menu";
import { safe, type SessionUser } from "@/components/catalog-helpers";
import { getSession } from "@/lib/session";
import type { Category } from "@/lib/types";

export async function TopBar({ user }: { user?: SessionUser | null } = {}) {
  const sessionUser = user === undefined ? (await safe(() => getSession(), null))?.user ?? null : user;
  return (
    <div className="border-b border-gray-100 bg-white text-[13px] text-gray-600">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-1.5">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-1.5">
            <Truck className="size-4 text-green-600" /> Free Shipping on Orders 500 EGP
          </span>
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <Gift className="size-4 text-green-600" /> New Arrivals Daily
          </span>
        </div>
        <div className="flex items-center gap-5">
          <a href="tel:+18001234567" className="hidden items-center gap-1.5 hover:text-green-700 md:inline-flex">
            <Phone className="size-4" /> +1 (800) 123-4567
          </a>
          <a href="mailto:support@freshcart.com" className="hidden items-center gap-1.5 hover:text-green-700 md:inline-flex">
            <Mail className="size-4" /> support@freshcart.com
          </a>
          {sessionUser ? (
            <Link href="/profile" className="inline-flex items-center gap-1.5 font-medium hover:text-green-700">
              <User className="size-4" /> {sessionUser.name}
            </Link>
          ) : (
            <>
              <Link href="/login" className="inline-flex items-center gap-1.5 hover:text-green-700">
                <User className="size-4" /> Sign In
              </Link>
              <Link href="/signup" className="inline-flex items-center gap-1.5 hover:text-green-700">
                <UserPlus className="size-4" /> Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function SiteHeader({
  user = null,
  cartCount = 0,
  wishlistCount = 0,
  categories = [],
}: {
  user?: SessionUser | null;
  cartCount?: number;
  wishlistCount?: number;
  categories?: Category[];
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
      <div className="relative mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-5">
        <MobileMenu categories={categories} userName={user?.name ?? null} />
        <Link href="/" className="flex shrink-0 items-center gap-1" aria-label="FreshCart home">
          <Image src="/images/freshcart-logo.svg" alt="FreshCart" width={150} height={36} priority className="h-9 w-auto" />
        </Link>

        <form action="/search" method="get" role="search" className="hidden min-w-0 flex-1 md:flex">
          <div className="flex w-full max-w-xl overflow-hidden rounded-full border border-gray-300 bg-white focus-within:border-green-600">
            <input
              type="search"
              name="keyword"
              placeholder="Search for products, brands and more..."
              aria-label="Search products"
              className="min-w-0 flex-1 px-4 py-2 text-sm outline-none"
            />
            <button type="submit" aria-label="Search" className="m-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-green-600 text-white transition hover:bg-green-700">
              <Search className="size-4" />
            </button>
          </div>
        </form>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <Link href="/" className="rounded-md px-2 py-1.5 text-[15px] font-medium text-gray-800 hover:text-green-700">
            Home
          </Link>
          <Link href="/products" className="rounded-md px-2 py-1.5 text-[15px] font-medium text-gray-800 hover:text-green-700">
            Shop
          </Link>
          <CategoriesMenu categories={categories} />
          <Link href="/brands" className="rounded-md px-2 py-1.5 text-[15px] font-medium text-gray-800 hover:text-green-700">
            Brands
          </Link>
        </nav>

        <Link href="/help" className="ml-auto hidden items-center gap-2 xl:flex" aria-label="Support, 24/7 help">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-green-100 text-green-700">
            <Headset className="size-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-xs text-gray-400">Support</span>
            <span className="block text-[13px] font-semibold text-gray-800">24/7 Help</span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-1 sm:gap-2 xl:ml-0">
          <Link
            href="/wishlist"
            aria-label={`Wishlist, ${wishlistCount} items`}
            className="relative inline-flex size-10 items-center justify-center rounded-full text-gray-700 transition hover:bg-green-50 hover:text-green-700"
          >
            <Heart className="size-5" />
            {wishlistCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-[11px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>
          <Link
            href="/cart"
            aria-label={`Cart, ${cartCount} items`}
            className="relative inline-flex size-10 items-center justify-center rounded-full text-gray-700 transition hover:bg-green-50 hover:text-green-700"
          >
            <ShoppingCart className="size-5" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          {user ? (
            <UserMenu name={user.name} />
          ) : (
            <Link
              href="/login"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-green-600 px-4 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <User className="size-4" /> Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default SiteHeader;
