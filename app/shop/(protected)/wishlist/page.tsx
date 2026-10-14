"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Trash2, Package, Sparkles } from "lucide-react";
import Image from "next/image";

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

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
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
        <section className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:mb-8 sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-100/60 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Your personal collection
              </div>

              <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                My Wishlist
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Keep track of the products you love and save them for later.
              </p>
            </div>

            {/* Wishlist Summary */}
            <div className="shrink-0 rounded-2xl bg-white/80 px-5 py-3 shadow-sm backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                  <Heart className="h-5 w-5 fill-emerald-600 text-emerald-600" />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Saved products
                  </p>

                  <p className="mt-0.5 text-xl font-black text-slate-900">
                    {wishlist.length}{" "}
                    <span className="text-sm font-semibold text-slate-500">
                      {wishlist.length === 1 ? "item" : "items"}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Empty Wishlist */}
        {wishlist.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
              <Heart size={32} className="text-emerald-600" />
            </div>

            <h2 className="text-lg font-semibold text-gray-800">
              Your wishlist is empty
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Save products you like and find them here later.
            </p>

            <Link
              href="/shop/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              <ShoppingCart size={16} />
              Browse Products
            </Link>
          </div>
        ) : (
          <>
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
                          <Image
                            src={product.imageUrl}
                            alt={product.title}
                            fill
                            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                            className="object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-gray-400">
                            <Package size={40} />
                          </div>
                        )}
                      </Link>

                      {/* Remove from Wishlist */}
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

                    {/* Product Information */}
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
