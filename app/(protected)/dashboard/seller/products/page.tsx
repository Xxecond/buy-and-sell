"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  ImageIcon,
  Loader2,
  ShoppingBag,
  RefreshCw,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { deleteProduct } from "@/features/product/services/prod";
import { getImageUrl } from "@/lib/imageUrl";
import Image from "next/image";

import { useMyProducts } from "@/features/product/hooks/useMyProducts";
import { queryKeys } from "@/lib/react-query/queryKeys";
import { Product } from "@/features/product/type";

export default function SellerProductsPage() {
  const queryClient = useQueryClient();
  const {
    data: products = [],
    isLoading: loading,
    error: queryError,
  } = useMyProducts();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const error =
    queryError instanceof Error
      ? queryError.message
      : "We couldn't load your products. Please check your connection and try again.";

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product? This action cannot be undone.",
    );
    if (!confirmed) return;
    try {
      setDeletingId(id);
      await deleteProduct(id);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.products.myProducts,
      });
    } catch (error) {
      console.error("Failed to delete product:", error);
      window.alert("Failed to delete this product. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const getProductStatus = (product: Product) => {
    if (product.status === "REJECTED") {
      return {
        label: "Rejected",
        className: "bg-red-50 text-red-700",
      };
    }
    if (product.status === "PENDING") {
      return {
        label: "Pending approval",
        className: "bg-yellow-50 text-yellow-700",
      };
    }
    if (product.status === "APPROVED" && !product.available) {
      return {
        label: "Unavailable",
        className: "bg-gray-100 text-gray-700",
      };
    }
    if (product.status === "APPROVED" && product.stock <= 0) {
      return {
        label: "Out of stock",
        className: "bg-red-50 text-red-600",
      };
    }
    if (product.status === "APPROVED" && product.available) {
      return {
        label: "Available",
        className: "bg-emerald-50 text-emerald-700",
      };
    }
    if (product.stock <= 0) {
      return {
        label: "Out of stock",
        className: "bg-red-50 text-red-600",
      };
    }
    if (product.available) {
      return {
        label: "Available",
        className: "bg-emerald-50 text-emerald-700",
      };
    }
    return {
      label: "Pending approval",
      className: "bg-yellow-50 text-yellow-700",
    };
  };

  if (loading) {
    return (
      <div className="min-h-[400px] bg-gray-50 p-6 lg:p-8">
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={28} className="animate-spin text-emerald-700" />
            <p className="text-sm text-gray-500">Loading your products...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100">
                <Package size={20} className="text-emerald-700" />
              </div>
              <span className="text-sm font-medium text-emerald-700">
                Seller Center
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              My Products
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage the products you have listed on your store.
            </p>
          </div>
          <Link
            href="/dashboard/seller/products/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <Plus size={18} />
            Add Product
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() =>
                void queryClient.invalidateQueries({
                  queryKey: queryKeys.products.myProducts,
                })
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
                <ShoppingBag size={18} className="text-emerald-700" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Products</p>
                <p className="text-lg font-bold text-gray-900">{products.length}</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
                <Package size={18} className="text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">In Stock</p>
                <p className="text-lg font-bold text-gray-900">
                  {products.filter((product) => product.stock > 0).length}
                </p>
              </div>
            </div>
          </div>
          <div className="col-span-2 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:col-span-1">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50">
                <Package size={18} className="text-red-500" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Out of Stock</p>
                <p className="text-lg font-bold text-gray-900">
                  {products.filter((product) => product.stock <= 0).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {products.map((product) => {
            const status = getProductStatus(product);
            const primaryImage = product.images?.find((image) => image.isPrimary)?.url ?? product.imageUrl;

            return (
              <article
                key={product.id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
              >
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                    {primaryImage ? (
                      <Image
                        src={getImageUrl(primaryImage)}
                        alt={product.title}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-300">
                        <ImageIcon size={24} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="line-clamp-1 text-lg font-bold text-gray-900">
                          {product.title}
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                          {product.category?.name || "Uncategorized"}
                        </p>
                      </div>
                      <span
                        className={`inline-flex w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-gray-600">
                      <span>Stock: {product.stock}</span>
                      <span>•</span>
                      <span>GH₵ {Number(product.price).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:self-start">
                    <Link
                      href={`/dashboard/seller/products/${product.id}/edit`}
                      className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-emerald-200 hover:text-emerald-700"
                    >
                      <Pencil size={15} />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleDelete(product.id)}
                      disabled={deletingId === product.id}
                      className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Trash2 size={15} />
                      {deletingId === product.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
