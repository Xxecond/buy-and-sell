"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  HeartOff,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Package,
} from "lucide-react";

import { useWishlistQuery } from "@/features/wishlist/hooks/useWishlistQuery";
import { removeFromWishlist } from "@/features/wishlist/services/wish";
import { getImageUrl } from "@/lib/imageUrl";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/react-query/queryKeys";
import { type WishlistItem } from "@/features/wishlist/type";

export default function WishlistPage() {
  const queryClient = useQueryClient();
  const {
    data: items = [],
    isLoading: loading,
    isError,
  } = useWishlistQuery();
  const [removingId, setRemovingId] = useState<number | null>(null);

  const wishlistItems = items as WishlistItem[];

  const handleRemove = async (productId: number) => {
    try {
      setRemovingId(productId);

      await removeFromWishlist(productId);
      await queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.all });
    } catch (error) {
      console.error("Failed to remove wishlist item:", error);
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-8 sm:py-10 lg:px-8 lg:py-12">
          {/* Header skeleton */}
          <div className="mb-8 overflow-hidden rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 animate-pulse rounded-2xl bg-slate-100" />

              <div className="space-y-2">
                <div className="h-7 w-40 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-4 w-56 animate-pulse rounded-lg bg-slate-100" />
              </div>
            </div>
          </div>

          {/* Product skeletons */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <div className="aspect-square animate-pulse bg-slate-100" />

                <div className="space-y-3 p-4">
                  <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
                  <div className="h-5 w-2/5 animate-pulse rounded bg-slate-100" />
                  <div className="h-10 w-full animate-pulse rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {/* Page Header */}
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8 lg:mb-10">
          {/* Decorative background */}
          <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-emerald-100/60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 right-24 h-32 w-32 rounded-full bg-teal-100/50 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100">
                <Heart
                  size={27}
                  strokeWidth={2}
                  className="fill-emerald-600 text-emerald-700"
                />
              </div>

              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Saved for later
                </p>

                <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  My Wishlist
                </h1>

                <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                  Keep track of the products you love and come back to them
                  whenever you&apos;re ready.
                </p>
              </div>
            </div>

            {items.length > 0 && (
              <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
                <Heart size={16} className="text-emerald-600" />
                <span>
                  {items.length} {items.length === 1 ? "item" : "items"}
                </span>
              </div>
            )}
          </div>
        </section>

        {isError ? (
          <section className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700 shadow-sm">
            We couldn&apos;t load your wishlist right now.
          </section>
        ) : items.length === 0 ? (
          /* Empty Wishlist */
          <section className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm sm:px-8 sm:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
              <HeartOff size={36} className="text-emerald-600" />
            </div>

            <h2 className="mt-6 text-xl font-bold text-slate-900 sm:text-2xl">
              Your wishlist is empty
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 sm:text-base">
              You haven&apos;t saved any products yet. Browse the marketplace
              and tap the heart on products you want to keep.
            </p>

            <Link
              href="/shop/products"
              className="mx-auto mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
            >
              <ShoppingBag size={18} />
              Start Shopping
              <ArrowRight size={17} />
            </Link>
          </section>
        ) : (
          <>
            {/* Wishlist Content Header */}
            <div className="mb-5 flex items-end justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  Saved Products
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Products you&apos;ve saved to your wishlist.
                </p>
              </div>

              <Link
                href="/shop/products"
                className="hidden items-center gap-1.5 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800 sm:flex"
              >
                Continue Shopping
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {wishlistItems.map((item) => {
                const product = item.product;
                const isRemoving = removingId === product.id;

                return (
                  <article
                    key={item.id}
                    className={`group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 ${
                      isRemoving
                        ? "scale-[0.98] opacity-50"
                        : "hover:-translate-y-1 hover:shadow-lg"
                    }`}
                  >
                    {/* Image */}
                    <div className="relative aspect-square overflow-hidden bg-slate-100">
                      <Link
                        href={`/shop/products/${product.id}`}
                        className="block h-full w-full"
                        aria-label={`View ${product.title}`}
                      >
                        <Image
                          src={getImageUrl(product.imageUrl)}
                          alt={product.title}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      </Link>

                      {/* Wishlist indicator */}
                      <div className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur-sm">
                        <Heart
                          size={15}
                          className="fill-emerald-600 text-emerald-600"
                        />
                      </div>

                      {/* Remove button */}
                      <button
                        type="button"
                        onClick={() => handleRemove(product.id)}
                        disabled={isRemoving}
                        aria-label={`Remove ${product.title} from wishlist`}
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-500 opacity-100 shadow-sm backdrop-blur-sm transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-60 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        {isRemoving ? (
                          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-emerald-600" />
                        ) : (
                          <Trash2 size={15} />
                        )}
                      </button>
                    </div>

                    {/* Product Details */}
                    <div className="p-3.5 sm:p-4">
                      <Link
                        href={`/shop/products/${product.id}`}
                        className="block"
                      >
                        <h3 className="line-clamp-2 min-h-[2.75rem] text-sm font-semibold leading-5 text-slate-800 transition group-hover:text-emerald-700 sm:text-base">
                          {product.title}
                        </h3>
                      </Link>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <p className="text-base font-black text-slate-900 sm:text-lg">
                          GH₵ {Number(product.price).toFixed(2)}
                        </p>

                        {product.stock !== undefined && (
                          <span
                            className={`hidden rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wide sm:inline-flex ${
                              product.stock > 0
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {product.stock > 0 ? "In stock" : "Sold out"}
                          </span>
                        )}
                      </div>

                      {/* Mobile stock status */}
                      {product.stock !== undefined && (
                        <div className="mt-2 sm:hidden">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${
                              product.stock > 0
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {product.stock > 0 ? "In stock" : "Sold out"}
                          </span>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="mt-4 flex gap-2">
                        <Link
                          href={`/shop/products/${product.id}`}
                          className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-800 sm:text-sm"
                        >
                          <Package size={15} />
                          View Product
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleRemove(product.id)}
                          disabled={isRemoving}
                          aria-label={`Remove ${product.title}`}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50 sm:hidden"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Mobile Continue Shopping */}
            <div className="mt-8 sm:hidden">
              <Link
                href="/shop/products"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
              >
                Continue Shopping
                <ArrowRight size={16} />
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
