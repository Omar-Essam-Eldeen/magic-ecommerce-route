import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildHref, type SearchParams } from "@/components/catalog-helpers";
import { cn } from "@/lib/utils";

export function PaginationLinks({
  basePath,
  searchParams,
  currentPage,
  totalPages,
}: {
  basePath: string;
  searchParams: SearchParams;
  currentPage: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;
  const pages: (number | "…")[] = [];
  const windowSize = 2;
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= windowSize) pages.push(p);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  const btn =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-gray-200 bg-white px-2 text-sm font-medium text-gray-700 transition hover:border-green-600 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-green-600";
  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {currentPage > 1 ? (
        <Link href={buildHref(basePath, searchParams, { page: currentPage - 1 })} className={btn} aria-label="Previous page">
          <ChevronLeft className="size-4" /> Previous
        </Link>
      ) : (
        <span className={cn(btn, "cursor-not-allowed opacity-40")} aria-disabled="true">
          <ChevronLeft className="size-4" /> Previous
        </span>
      )}
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-1 text-gray-400" aria-hidden>
            …
          </span>
        ) : (
          <Link
            key={p}
            href={buildHref(basePath, searchParams, { page: p })}
            aria-current={p === currentPage ? "page" : undefined}
            className={cn(btn, p === currentPage && "border-green-600 bg-green-600 text-white hover:text-white")}
          >
            {p}
          </Link>
        ),
      )}
      {currentPage < totalPages ? (
        <Link href={buildHref(basePath, searchParams, { page: currentPage + 1 })} className={btn} aria-label="Next page">
          Next <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span className={cn(btn, "cursor-not-allowed opacity-40")} aria-disabled="true">
          Next <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}

export default PaginationLinks;
