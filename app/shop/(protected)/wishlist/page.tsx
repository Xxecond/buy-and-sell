"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Trash2, Package } from "lucide-react";

import { useWishlist } from "@/contexts/wishlist/wishlistContext";
import { useCart } from "@/contexts/cart/cartContext";

export default function WishlistPage() {
  const { wishlist, loading, toggleWishlist } = useWishlist();

  const { addItem } = useCart();

  const handleAddToCart = async (productId: number) => {
    try {
      await addItem(productId, 1);
    } catch (error) {
      console.error("Failed to add product to cart:", error);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-200" />
            <div className="mt-3 h-4 w-64 animate-pulse rounded bg-gray-200" />
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                <div className="h-56 animate-pulse bg-gray-200" />

                <div className="space-y-3 p-4">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
                  <div className="h-5 w-1/2 animate-pulse rounded bg-gray-200" />
                  <div className="h-10 animate-pulse rounded-xl bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 lg:px-20 lg:py-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <Heart size={28} className="fill-red-500 text-red-500" />

            <h1 className="text-2xl font-bold text-gray-900 lg:text-3xl">
              My Wishlist
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Products you saved for later.
          </p>
        </div>

        {/* Empty Wishlist */}
        {wishlist.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
            <Heart size={48} className="mx-auto mb-4 text-gray-300" />

            <h2 className="text-lg font-semibold text-gray-800">
              Your wishlist is empty
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Save products you like and find them here later.
            </p>

            <Link
              href="/shop/products"
              className="mt-6 inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <>
            {/* Count */}
            <div className="mb-5 text-sm text-gray-500">
              {wishlist.length} {wishlist.length === 1 ? "item" : "items"} saved
            </div>

            {/* Products */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {wishlist.map((item) => {
                const product = item.product;

                const isOutOfStock = !product.available || product.stock <= 0;

                return (
                  <div
                    key={item.id}
                    className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    {/* Image */}
                    <div className="relative h-48 overflow-hidden bg-gray-100 sm:h-56 lg:h-64">
                      <Link
                        href={`/shop/products/${product.id}`}
                        className="block h-full w-full"
                      >
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.title}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-gray-400">
                            <Package size={40} />
                          </div>
                        )}
                      </Link>

                      {/* Remove Wishlist */}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label="Remove from wishlist"
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm transition hover:scale-105"
                      >
                        <Heart
                          size={17}
                          className="fill-red-500 text-red-500"
                        />
                      </button>

                      {/* Out of Stock */}
                      {isOutOfStock && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                          <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-gray-800">
                            Out of stock
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="p-3.5 lg:p-4">
                      <Link href={`/shop/products/${product.id}`}>
                        <h2 className="line-clamp-2 min-h-[40px] text-sm font-semibold leading-5 text-gray-800 transition hover:text-emerald-700 lg:text-base">
                          {product.title}
                        </h2>
                      </Link>

                      <p className="mt-2 text-lg font-bold text-gray-900">
                        ₵
                        {Number(product.price).toLocaleString("en-GH", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>

                      {/* Actions */}
                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product.id)}
                          disabled={isOutOfStock}
                          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                            isOutOfStock
                              ? "cursor-not-allowed bg-gray-100 text-gray-400"
                              : "bg-emerald-700 text-white hover:bg-emerald-800"
                          }`}
                        >
                          <ShoppingCart size={16} />

                          {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          aria-label="Remove from wishlist"
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
