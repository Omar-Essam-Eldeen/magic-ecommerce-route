import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { getCart, getProduct, getWishlist } from "@/lib/server-api";
import { getGuestCart, getGuestWishlist, getSession } from "@/lib/session";
import { formatEGP } from "@/lib/format";
import type { Product } from "@/lib/types";
import { addToCartAction, removeWishlistAction } from "@/app/actions";

export const metadata: Metadata = {
  title: "My Wishlist | FreshCart",
  description: "Products you saved for later on FreshCart. Move them to your cart whenever you are ready.",
};

export default async function WishlistPage() {
  const session = await getSession();
  let products: Product[] = [];
  let cartIds = new Set<string>();

  if (session) {
    try {
      products = await getWishlist(session.token);
    } catch {
      products = [];
    }
    try {
      const cartRes = await getCart(session.token);
      cartIds = new Set((cartRes.data?.products ?? []).map((i) => i.product._id));
    } catch {
      cartIds = new Set();
    }
  } else {
    const ids = await getGuestWishlist();
    const resolved = await Promise.all(
      ids.map(async (id) => {
        try {
          return await getProduct(id);
        } catch {
          return null;
        }
      }),
    );
    products = resolved.filter((p): p is Product => p !== null);
    const guestCart = await getGuestCart();
    cartIds = new Set(guestCart.map((g) => g.productId));
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="mb-8 flex items-center gap-2 text-3xl font-bold text-slate-900">
        <Heart className="text-green-600" /> My Wishlist
      </h1>

      {products.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="mb-2 text-lg font-semibold text-slate-800">Your wishlist is empty</p>
          <p className="mb-6 text-slate-500">Tap the heart on any product to save it here for later.</p>
          <Link href="/products" className="inline-block rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700">
            Browse Products
          </Link>
        </section>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-160 text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-sm uppercase tracking-wide text-slate-500">
                <th scope="col" className="px-4 py-3">Product</th>
                <th scope="col" className="px-4 py-3">Price</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {products.map((p) => {
                const inCart = cartIds.has(p._id);
                const inStock = p.quantity > 0;
                return (
                  <tr key={p._id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Link href={`/products/${p._id}`}>
                          <Image src={p.imageCover} alt={p.title} width={64} height={64} className="h-16 w-16 rounded-lg object-cover" />
                        </Link>
                        <div>
                          <Link href={`/products/${p._id}`} className="font-semibold text-slate-900 hover:text-green-700">
                            {p.title}
                          </Link>
                          <p className="text-sm text-slate-500">{p.category?.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-green-700">{formatEGP(p.priceAfterDiscount ?? p.price)}</span>
                      {p.priceAfterDiscount && (
                        <span className="ml-2 text-sm text-slate-400 line-through">{formatEGP(p.price)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {inCart ? (
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">In Cart</span>
                      ) : inStock ? (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">In Stock</span>
                      ) : (
                        <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">Out of Stock</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {inCart ? (
                          <Link href="/cart" className="inline-flex items-center gap-1 rounded-lg border border-green-600 px-3 py-2 text-sm font-semibold text-green-700 hover:bg-green-50">
                            <ShoppingCart size={16} /> View Cart
                          </Link>
                        ) : (
                          <form action={addToCartAction}>
                            <input type="hidden" name="productId" value={p._id} />
                            <input type="hidden" name="count" value="1" />
                            <button type="submit" disabled={!inStock} className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50">
                              <ShoppingCart size={16} /> Add to Cart
                            </button>
                          </form>
                        )}
                        <form action={removeWishlistAction.bind(null, p._id)}>
                          <button type="submit" aria-label={`Remove ${p.title} from wishlist`} className="rounded-md p-2 text-red-600 hover:bg-red-50">
                            <Trash2 size={18} />
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
