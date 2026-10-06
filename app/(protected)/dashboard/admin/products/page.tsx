"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  Package,
  Clock3,
  Store,
  Boxes,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import {
  getPendingProducts,
  updateProductStatus,
} from "@/features/product/services/adminProd";

import { getImageUrl } from "@/lib/imageUrl";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const loadProducts = async () => {
    try {
      setLoading(true);

      const data = await getPendingProducts();

      setProducts(data);
    } catch (error) {
      console.error("Failed to load pending products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleDecision = async (
    productId: number,
    status: "APPROVED" | "REJECTED",
  ) => {
    try {
      setProcessingId(productId);

      await updateProductStatus(productId, status);

      await loadProducts();
    } catch (error) {
      console.error("Failed to update product status:", error);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
          {/* Header skeleton */}
          <section className="mb-8 overflow-hidden rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 animate-pulse rounded-2xl bg-slate-100" />

              <div className="space-y-2">
                <div className="h-7 w-52 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-4 w-72 animate-pulse rounded-lg bg-slate-100" />
              </div>
            </div>
          </section>

          {/* Product skeletons */}
          <div className="space-y-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col gap-5 sm:flex-row">
                  <div className="h-40 w-full shrink-0 animate-pulse rounded-xl bg-slate-100 sm:h-32 sm:w-32" />

                  <div className="flex-1 space-y-3">
                    <div className="h-5 w-2/5 animate-pulse rounded bg-slate-100" />
                    <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                    <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
                    <div className="h-5 w-1/4 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>

                <div className="mt-5 flex gap-3">
                  <div className="h-10 w-28 animate-pulse rounded-xl bg-slate-100" />
                  <div className="h-10 w-28 animate-pulse rounded-xl bg-slate-100" />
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
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-6 text-white shadow-sm sm:p-8">
          {/* Decorative elements */}
          <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-32 h-44 w-44 rounded-full bg-teal-400/10 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-400/20">
                <ShieldCheck size={28} className="text-emerald-400" />
              </div>

              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-400">
                  Platform Management
                </p>

                <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                  Product Approvals
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                  Review products submitted by sellers and decide which items
                  are ready to appear on the marketplace.
                </p>
              </div>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/10">
              <Clock3 size={16} className="text-emerald-400" />
              <span>
                {products.length}{" "}
                {products.length === 1 ? "pending review" : "pending reviews"}
              </span>
            </div>
          </div>
        </section>

        {products.length === 0 ? (
          /* Empty State */
          <section className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm sm:px-8 sm:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
              <CheckCircle2 size={38} className="text-emerald-600" />
            </div>

            <h2 className="mt-6 text-xl font-bold text-slate-900 sm:text-2xl">
              Everything is up to date
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 sm:text-base">
              There are currently no products waiting for approval. New seller
              submissions will appear here when they are ready for review.
            </p>

            <Link
              href="/dashboard"
              className="mx-auto mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
            >
              Back to Dashboard
              <ArrowRight size={17} />
            </Link>
          </section>
        ) : (
          <>
            {/* Section Heading */}
            <div className="mb-5 flex items-end justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  Products Awaiting Review
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Carefully review each submission before approving it.
                </p>
              </div>

              <div className="hidden items-center gap-2 rounded-full bg-yellow-50 px-3 py-1.5 text-xs font-bold text-yellow-700 sm:flex">
                <Clock3 size={14} />
                {products.length} pending
              </div>
            </div>

            {/* Product List */}
            <div className="space-y-5">
              {products.map((product) => {
                const isProcessing = processingId === product.id;

                return (
                  <article
                    key={product.id}
                    className={`overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 ${
                      isProcessing
                        ? "opacity-70"
                        : "hover:border-emerald-100 hover:shadow-md"
                    }`}
                  >
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-col gap-5 lg:flex-row">
                        {/* Product Image */}
                        <Link
                          href={`/shop/products/${product.id}`}
                          className="group relative block h-52 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-40 sm:w-40 lg:h-44 lg:w-44"
                        >
                          <Image
                            src={getImageUrl(product.imageUrl)}
                            alt={product.title}
                            fill
                            sizes="(max-width: 640px) 100vw, 176px"
                            className="object-cover transition duration-500 group-hover:scale-105"
                          />

                          <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition group-hover:opacity-100">
                            <span className="p-3 text-xs font-semibold text-white">
                              View product
                            </span>
                          </div>
                        </Link>

                        {/* Product Information */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                              <div className="mb-2 flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-yellow-700">
                                  <Clock3 size={12} />
                                  Pending Review
                                </span>

                                {product.category?.name && (
                                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                                    {product.category.name}
                                  </span>
                                )}
                              </div>

                              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                                {product.title}
                              </h2>

                              <p className="mt-2 line-clamp-3 max-w-3xl text-sm leading-6 text-slate-500">
                                {product.description}
                              </p>
                            </div>

                            <div className="shrink-0">
                              <p className="text-xl font-black text-slate-900">
                                GH₵ {Number(product.price).toFixed(2)}
                              </p>
                            </div>
                          </div>

                          {/* Product Meta */}
                          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm">
                                <Boxes size={17} className="text-emerald-700" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Stock
                                </p>
                                <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">
                                  {product.stock}{" "}
                                  {product.stock === 1 ? "item" : "items"}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm">
                                <Store size={17} className="text-emerald-700" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Seller
                                </p>
                                <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">
                                  {product.seller?.name || "Unknown seller"}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm">
                                <Package
                                  size={17}
                                  className="text-emerald-700"
                                />
                              </div>

                              <div className="min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Product ID
                                </p>
                                <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">
                                  #{product.id}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Decision Area */}
                      <div className="mt-6 border-t border-slate-100 pt-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              Review this submission
                            </p>

                            <p className="mt-0.5 text-xs text-slate-500">
                              Approved products can become visible on the
                              marketplace.
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-3 sm:flex">
                            <button
                              type="button"
                              onClick={() =>
                                handleDecision(product.id, "REJECTED")
                              }
                              disabled={isProcessing}
                              className="inline-flex min-w-[120px] items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isProcessing ? (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-200 border-t-red-600" />
                              ) : (
                                <XCircle size={17} />
                              )}
                              Reject
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDecision(product.id, "APPROVED")
                              }
                              disabled={isProcessing}
                              className="inline-flex min-w-[120px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isProcessing ? (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-300 border-t-white" />
                              ) : (
                                <CheckCircle2 size={17} />
                              )}
                              Approve
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
