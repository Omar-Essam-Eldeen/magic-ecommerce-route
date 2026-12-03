import type { MetadataRoute } from "next";
import * as api from "@/lib/server-api";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://magic-ecommerce-route.vercel.app";

const STATIC_ROUTES = [
  "",
  "/products",
  "/categories",
  "/brands",
  "/deals",
  "/search",
  "/compare",
  "/contact",
  "/help",
  "/shipping",
  "/returns",
  "/track-order",
  "/delivery",
  "/about",
  "/privacy",
  "/terms",
  "/cookies",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.7,
  }));

  try {
    const [products, categories, brands] = await Promise.all([
      api.getProducts({ page: 1, limit: 100 }),
      api.getCategories({ limit: 100 }),
      api.getBrands({ limit: 100 }),
    ]);

    for (const product of products.data) {
      entries.push({
        url: `${SITE_URL}/products/${product._id}`,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
    for (const category of categories.data) {
      entries.push({
        url: `${SITE_URL}/categories/${category._id}`,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
    for (const brand of brands.data) {
      entries.push({
        url: `${SITE_URL}/brands/${brand._id}`,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  } catch {
    // Static routes still ship if the API is unreachable at build time.
  }

  return entries;
}
