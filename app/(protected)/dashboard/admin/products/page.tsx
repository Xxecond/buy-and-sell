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
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  getPendingProducts,
  updateProductStatus,
} from "@/features/product/services/adminProd";

import { getImageUrl } from "@/lib/imageUrl";

type Product = {
  id: number;
  title: string;
  description: string;
  price: number | string;
  stock: number;
  imageUrl: string;
  category?: {
    name: string;
  };
  seller?: {
    name: string;
  };
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPendingProducts();

      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load pending products:", err);
      setError("Unable to load pending products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => {
      setNotice("");
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [notice]);

  const handleDecision = async (
    productId: number,
    status: "APPROVED" | "REJECTED",
  ) => {
    try {
      setProcessingId(productId);
      setError("");
      setNotice("");

      await updateProductStatus(productId, status);

      setProducts((currentProducts) =>
        currentProducts.filter((product) => product.id !== productId),
      );

      setNotice(
        status === "APPROVED"
          ? "Product approved successfully."
          : "Product rejected successfully.",
      );
    } catch (err) {
      console.error("Failed to update product status:", err);

      setError(
        status === "APPROVED"
          ? "Unable to approve this product. Please try again."
          : "Unable to reject this product. Please try again.",
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="min-h-full">
      {/* Page Header */}
      <section className="mb-7 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15">
                <ShieldCheck size={17} className="text-emerald-400" />
              </div>

              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Admin Center
              </span>
            </div>

            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              Product Approvals
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Review seller submissions, verify product information, and decide
              which products can appear on your marketplace.
            </p>
          </div>

          <div className="hidden shrink-0 sm:flex">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Pending Reviews
              </p>

              <div className="mt-2 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />

                <span className="text-sm font-semibold text-white">
                  {products.length}{" "}
                  {products.length === 1 ? "product" : "products"} awaiting
                  review
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Success Notification */}
      {notice && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />

          <p className="flex-1 font-medium">{notice}</p>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 transition hover:bg-emerald-100"
          >
            <XCircle size={16} />
          </button>
        </div>
      )}

      {/* Error Notification */}
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <p className="flex-1">{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="rounded-lg p-1 transition hover:bg-red-100"
          >
            <XCircle size={16} />
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="space-y-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-col gap-5 sm:flex-row">
                <div className="h-44 w-full shrink-0 animate-pulse rounded-xl bg-slate-100 sm:h-36 sm:w-36" />

                <div className="flex-1 space-y-4">
                  <div className="h-4 w-28 animate-pulse rounded-full bg-slate-100" />

                  <div className="h-6 w-2/5 animate-pulse rounded-lg bg-slate-100" />

                  <div className="h-4 w-full animate-pulse rounded bg-slate-100" />

                  <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />

                  <div className="h-5 w-1/4 animate-pulse rounded bg-slate-100" />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {Array.from({ length: 3 }).map((_, itemIndex) => (
                  <div
                    key={itemIndex}
                    className="h-16 animate-pulse rounded-xl bg-slate-50"
                  />
                ))}
              </div>

              <div className="mt-5 flex gap-3 border-t border-slate-100 pt-5">
                <div className="h-10 w-28 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-10 w-28 animate-pulse rounded-xl bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : error && products.length === 0 ? (
        /* Failed to Load */
        <section className="rounded-2xl border border-slate-100 bg-white px-5 py-14 text-center shadow-sm sm:px-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <AlertCircle size={26} className="text-red-500" />
          </div>

          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Could not load products
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Something went wrong while retrieving products awaiting approval.
            Please try again.
          </p>

          <button
            type="button"
            onClick={() => void loadProducts()}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </section>
      ) : products.length === 0 ? (
        /* Empty State */
        <section className="rounded-2xl border border-slate-100 bg-white px-5 py-14 text-center shadow-sm sm:px-8 sm:py-16">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
            <CheckCircle2 size={32} className="text-emerald-600" />
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-emerald-700">
            All caught up
          </p>

          <h2 className="mt-2 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
            No products awaiting approval
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 sm:text-base">
            There are currently no products waiting for review. New seller
            submissions will appear here when they are ready for approval.
          </p>

          <Link
            href="/dashboard"
            className="mx-auto mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
          >
            Back to Dashboard
            <ArrowRight size={16} />
          </Link>
        </section>
      ) : (
        <>
          {/* Section Heading */}
          <section className="mb-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Marketplace Management
                </p>

                <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                  Products Awaiting Review
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Carefully review each submission before making a decision.
                </p>
              </div>

              <div className="flex w-fit items-center gap-2 rounded-full bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
                <Clock3 size={14} />
                {products.length}{" "}
                {products.length === 1 ? "pending product" : "pending products"}
              </div>
            </div>
          </section>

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
                      : "hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-md"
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
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                                <Clock3 size={12} />
                                Pending Review
                              </span>

                              {product.category?.name && (
                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                                  {product.category.name}
                                </span>
                              )}
                            </div>

                            <h3 className="break-words text-lg font-bold text-slate-900 sm:text-xl">
                              {product.title}
                            </h3>

                            <p className="mt-2 line-clamp-3 max-w-3xl text-sm leading-6 text-slate-500">
                              {product.description}
                            </p>
                          </div>

                          <div className="shrink-0">
                            <p className="text-xl font-black tracking-tight text-slate-900">
                              GH₵{" "}
                              {Number(product.price).toLocaleString("en-GH", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </p>
                          </div>
                        </div>

                        {/* Product Information Cards */}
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
                              <Package size={17} className="text-emerald-700" />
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
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            Review this submission
                          </p>

                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            Approving makes the product eligible to appear on
                            the marketplace, subject to your backend rules.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:flex">
                          <button
                            type="button"
                            onClick={() =>
                              void handleDecision(product.id, "REJECTED")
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
                              void handleDecision(product.id, "APPROVED")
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
  );
}
