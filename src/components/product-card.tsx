import Image from "next/image";
import Link from "next/link";
import { Eye, GitCompareArrows, Heart, Plus, ShoppingCart } from "lucide-react";
import { addToCartAction, toggleCompareAction, toggleWishlistAction } from "@/app/actions";
import { Stars } from "@/components/stars";
import { discountPercent, finalPrice, formatEGP } from "@/lib/format";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  inWishlist = false,
  inCompare = false,
  layout = "grid",
}: {
  product: Product;
  inWishlist?: boolean;
  inCompare?: boolean;
  layout?: "grid" | "list";
}) {
  const off = discountPercent(product.price, product.priceAfterDiscount);
  const outOfStock = product.quantity <= 0;

  const actionIcons = (
    <div className="absolute right-2 top-2 z-10 flex flex-col gap-1.5">
      <form action={toggleWishlistAction.bind(null, product._id)}>
        <button
          type="submit"
          aria-label={inWishlist ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
          aria-pressed={inWishlist}
          className="inline-flex size-8 items-center justify-center rounded-full bg-white shadow transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-green-600"
        >
          <Heart className={cn("size-4", inWishlist ? "fill-red-500 text-red-500" : "text-gray-600")} />
        </button>
      </form>
      <form action={toggleCompareAction.bind(null, product._id)}>
        <button
          type="submit"
          aria-label={inCompare ? `Remove ${product.title} from compare` : `Add ${product.title} to compare`}
          aria-pressed={inCompare}
          className="inline-flex size-8 items-center justify-center rounded-full bg-white shadow transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-green-600"
        >
          <GitCompareArrows className={cn("size-4", inCompare ? "text-green-700" : "text-gray-600")} />
        </button>
      </form>
      <Link
        href={`/products/${product._id}`}
        aria-label={`View ${product.title}`}
        className="inline-flex size-8 items-center justify-center rounded-full bg-white shadow transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-green-600"
      >
        <Eye className="size-4 text-gray-600" />
      </Link>
    </div>
  );

  const priceRow = (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className="text-base font-bold text-green-700">{formatEGP(finalPrice(product))}</span>
      {off !== null && <span className="text-sm text-gray-400 line-through">{formatEGP(product.price)}</span>}
    </div>
  );

  const addForm = (
    <form action={addToCartAction}>
      <input type="hidden" name="productId" value={product._id} />
      <input type="hidden" name="count" value="1" />
      <button
        type="submit"
        disabled={outOfStock}
        aria-label={`Add ${product.title} to cart`}
        className={cn(
          "inline-flex items-center justify-center bg-green-600 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300 focus-visible:outline-2 focus-visible:outline-green-600",
          layout === "list" ? "h-9 gap-2 rounded-lg px-4 text-sm font-semibold" : "size-9 rounded-full shadow",
        )}
      >
        {layout === "list" ? (
          <>
            <ShoppingCart className="size-4" /> {outOfStock ? "Out of Stock" : "Add to Cart"}
          </>
        ) : (
          <Plus className="size-4" />
        )}
      </button>
    </form>
  );

  if (layout === "list") {
    return (
      <article className="flex gap-4 rounded-xl border border-gray-200 bg-white p-3 shadow-sm transition hover:shadow-md">
        <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-lg bg-gray-50">
          <Link href={`/products/${product._id}`} aria-label={product.title} className="relative block h-full">
            <Image src={product.imageCover} alt={product.title} fill sizes="128px" className="object-cover" />
          </Link>
          {off !== null && (
            <span className="absolute left-1 top-1 rounded bg-red-500 px-1.5 py-0.5 text-[11px] font-bold text-white">-{off}%</span>
          )}
          {actionIcons}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs font-medium text-gray-500">{product.category?.name}</span>
          <Link href={`/products/${product._id}`} className="line-clamp-2 font-semibold text-gray-900 hover:text-green-700">
            {product.title}
          </Link>
          <span className="flex items-center gap-1.5 text-sm text-gray-500">
            <Stars value={product.ratingsAverage} /> {product.ratingsAverage} ({product.ratingsQuantity})
          </span>
          <p className="line-clamp-2 text-sm text-gray-500">{product.description}</p>
          <div className="mt-auto flex items-center justify-between gap-2 pt-1">
            {priceRow}
            {addForm}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <Link href={`/products/${product._id}`} aria-label={product.title} className="relative block h-full">
          <Image
            src={product.imageCover}
            alt={product.title}
            fill
            sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 20vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        {off !== null && (
          <span className="absolute left-2 top-2 z-10 rounded bg-red-500 px-2 py-0.5 text-xs font-bold text-white">-{off}%</span>
        )}
        {outOfStock && (
          <span className="absolute bottom-2 left-2 z-10 rounded bg-gray-900/80 px-2 py-0.5 text-xs font-semibold text-white">
            Out of Stock
          </span>
        )}
        {actionIcons}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <span className="text-xs font-medium text-gray-500">{product.category?.name}</span>
        <Link
          href={`/products/${product._id}`}
          className="line-clamp-2 min-h-10 font-semibold leading-snug text-gray-900 hover:text-green-700"
        >
          {product.title}
        </Link>
        <span className="flex items-center gap-1.5 text-sm text-gray-500">
          <Stars value={product.ratingsAverage} /> {product.ratingsAverage} ({product.ratingsQuantity})
        </span>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          {priceRow}
          {addForm}
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
