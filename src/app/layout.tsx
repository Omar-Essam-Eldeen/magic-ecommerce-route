import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { FlashToast } from "@/components/flash-toast";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, TopBar } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import * as api from "@/lib/server-api";
import { getGuestCart, getGuestWishlist, getSession } from "@/lib/session";
import type { Category, SessionUser } from "@/lib/types";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://magic-ecommerce-route.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FreshCart — Fresh products delivered to your door",
    template: "%s | FreshCart",
  },
  description:
    "Shop groceries, fashion and electronics with free shipping on orders over 500 EGP. Secure payment, easy returns, 24/7 support.",
  openGraph: {
    title: "FreshCart — Fresh products delivered to your door",
    description: "Quality products, fast delivery, easy returns.",
    type: "website",
    siteName: "FreshCart",
  },
  twitter: {
    card: "summary_large_image",
    title: "FreshCart — Fresh products delivered to your door",
    description: "Quality products, fast delivery, easy returns.",
  },
};

interface HeaderData {
  user: SessionUser | null;
  cartCount: number;
  wishlistCount: number;
  categories: Category[];
}

async function loadHeaderData(): Promise<HeaderData> {
  const fallback: HeaderData = {
    user: null,
    cartCount: 0,
    wishlistCount: 0,
    categories: [],
  };
  try {
    const [session, categoriesRes] = await Promise.all([
      getSession(),
      api.getCategories({ limit: 100 }).catch(() => null),
    ]);
    const categories = categoriesRes?.data ?? [];

    if (session) {
      const [cart, wishlist] = await Promise.all([
        api.getCart(session.token).catch(() => null),
        api.getWishlist(session.token).catch(() => null),
      ]);
      return {
        user: session.user,
        cartCount: cart?.numOfCartItems ?? 0,
        wishlistCount: wishlist?.length ?? 0,
        categories,
      };
    }

    const [guestCart, guestWishlist] = await Promise.all([
      getGuestCart(),
      getGuestWishlist(),
    ]);
    return {
      user: null,
      cartCount: guestCart.length,
      wishlistCount: guestWishlist.length,
      categories,
    };
  } catch {
    return fallback;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { user, cartCount, wishlistCount, categories } = await loadHeaderData();

  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <TopBar user={user} />
        <SiteHeader
          user={user}
          cartCount={cartCount}
          wishlistCount={wishlistCount}
          categories={categories}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter categories={categories} />
        <Suspense fallback={null}>
          <FlashToast />
        </Suspense>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
