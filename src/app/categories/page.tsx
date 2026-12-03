import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { safe, unwrapArray } from "@/components/catalog-helpers";
import { getCategories } from "@/lib/server-api";
import type { Category } from "@/lib/types";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse FreshCart product categories — fashion, electronics, groceries and more.",
};

export default async function CategoriesPage() {
  const categories = unwrapArray<Category>(await safe(() => getCategories(), null));

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-r from-green-700 to-green-500 text-white">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1 text-sm text-green-100">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <ChevronRight className="size-4" aria-hidden />
            <span aria-current="page">Categories</span>
          </nav>
          <h1 className="text-3xl font-extrabold sm:text-4xl">Shop by Category</h1>
          <p className="mt-1 text-green-50">Find exactly what you need, faster</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        {categories.length === 0 ? (
          <p className="rounded-xl bg-gray-50 p-10 text-center text-gray-500">Categories are temporarily unavailable.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => (
              <li key={c._id}>
                <Link
                  href={`/categories/${c._id}`}
                  className="group block overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden bg-gray-50">
                    <Image src={c.image} alt="" fill sizes="(max-width:640px) 50vw, 25vw" className="object-cover transition duration-300 group-hover:scale-105" />
                  </span>
                  <span className="flex items-center justify-between px-4 py-3">
                    <span className="font-bold text-gray-900 group-hover:text-green-700">{c.name}</span>
                    <ArrowRight className="size-4 text-green-600" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
