"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  ImageIcon,
  Loader2,
  ShoppingBag,
  RefreshCw,
  Search,
  AlertCircle,
  CheckCircle2,
  X,
  Boxes,
  Clock,
  Ban,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import SellerHeroCard from "@/components/cards/sellerHeroCard";
import { deleteProduct } from "@/features/product/services/prod";
import { getImageUrl } from "@/lib/imageUrl";
import { useMyProducts } from "@/features/product/hooks/useMyProducts";
import { queryKeys } from "@/lib/react-query/queryKeys";
import type { Product } from "@/features/product/types";

type ProductFilter =
  | "ALL"
  | "AVAILABLE"
  | "PENDING"
  | "REJECTED"
  | "OUT_OF_STOCK"
  | "UNAVAILABLE";

type Notice = {
  type: "success" | "error";
  message: string;
};

export default function SellerProductsPage() {
  const queryClient = useQueryClient();

  const {
    data: products = [],
    isLoading,
    isFetching,
    error: queryError,
    refetch,
  } = useMyProducts();

  const [filter, setFilter] = useState<ProductFilter>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: "GHS",
      }),
    [],
  );

  const formatPrice = (price: number | string) => {
    const amount = Number(price);

    return Number.isFinite(amount)
      ? currencyFormatter.format(amount)
      : "GH₵0.00";
  };

  const getProductStatus = (product: Product) => {
    if (product.status === "REJECTED") {
      return {
        label: "Rejected",
        className: "bg-red-50 text-red-700 ring-red-200",
        filter: "REJECTED" as ProductFilter,
      };
    }

    if (product.status === "PENDING") {
      return {
        label: "Pending approval",
        className: "bg-amber-50 text-amber-700 ring-amber-200",
        filter: "PENDING" as ProductFilter,
      };
    }

    if (product.status === "APPROVED") {
      if (product.stock <= 0) {
        return {
          label: "Out of stock",
          className: "bg-red-50 text-red-700 ring-red-200",
          filter: "OUT_OF_STOCK" as ProductFilter,
        };
      }

      if (!product.available) {
        return {
          label: "Unavailable",
          className: "bg-slate-100 text-slate-600 ring-slate-200",
          filter: "UNAVAILABLE" as ProductFilter,
        };
      }

      return {
        label: "Available",
        className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
        filter: "AVAILABLE" as ProductFilter,
      };
    }

    if (product.stock <= 0) {
      return {
        label: "Out of stock",
        className: "bg-red-50 text-red-700 ring-red-200",
        filter: "OUT_OF_STOCK" as ProductFilter,
      };
    }

    if (product.available) {
      return {
        label: "Available",
        className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
        filter: "AVAILABLE" as ProductFilter,
      };
    }

    return {
      label: "Unavailable",
      className: "bg-slate-100 text-slate-600 ring-slate-200",
      filter: "UNAVAILABLE" as ProductFilter,
    };
  };

  const availableCount = products.filter(
    (product) =>
      product.status === "APPROVED" && product.available && product.stock > 0,
  ).length;

  const pendingCount = products.filter(
    (product) => product.status === "PENDING",
  ).length;

  const rejectedCount = products.filter(
    (product) => product.status === "REJECTED",
  ).length;

  const outOfStockCount = products.filter(
    (product) => product.status === "APPROVED" && product.stock <= 0,
  ).length;

  const unavailableCount = products.filter(
    (product) =>
      product.status === "APPROVED" && !product.available && product.stock > 0,
  ).length;

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return products.filter((product) => {
      const matchesFilter =
        filter === "ALL" || getProductStatus(product).filter === filter;

      const categoryName =
        typeof product.category === "string"
          ? product.category
          : (product.category?.name ?? "");

      const matchesSearch =
        !normalizedSearch ||
        product.title.toLowerCase().includes(normalizedSearch) ||
        categoryName.toLowerCase().includes(normalizedSearch);

      return matchesFilter && matchesSearch;
    });
  }, [products, filter, searchTerm]);

  const handleRefresh = async () => {
    setNotice(null);

    try {
      const result = await refetch();

      if (result.error) {
        setNotice({
          type: "error",
          message: "Unable to refresh your products. Please try again.",
        });
      }
    } catch {
      setNotice({
        type: "error",
        message: "Unable to refresh your products. Please try again.",
      });
    }
  };

  const handleDelete = async () => {
    if (!deletingProduct) return;

    const productId = deletingProduct.id;
    const productTitle = deletingProduct.title;

    try {
      setDeletingId(productId);
      setNotice(null);

      await deleteProduct(productId);

      await queryClient.invalidateQueries({
        queryKey: queryKeys.products.myProducts,
      });

      setDeletingProduct(null);

      setNotice({
        type: "success",
        message: `"${productTitle}" was deleted successfully.`,
      });
    } catch (error) {
      console.error("Failed to delete product:", error);

      setNotice({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't delete this product. Please try again.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const filterOptions: {
    label: string;
    value: ProductFilter;
    count: number;
  }[] = [
    { label: "All products", value: "ALL", count: products.length },
    { label: "Available", value: "AVAILABLE", count: availableCount },
    { label: "Pending", value: "PENDING", count: pendingCount },
    { label: "Rejected", value: "REJECTED", count: rejectedCount },
    { label: "Out of stock", value: "OUT_OF_STOCK", count: outOfStockCount },
    { label: "Unavailable", value: "UNAVAILABLE", count: unavailableCount },
  ];

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 bg-slate-50 px-4">
        <Loader2 className="h-9 w-9 animate-spin text-emerald-700" />
        <p className="text-sm font-medium text-slate-600">
          Loading your products...
        </p>
      </div>
    );
  }

  if (queryError && products.length === 0) {
    return (
      <div className="min-h-[400px] bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <AlertCircle className="h-7 w-7 text-red-600" />
          </div>

          <h2 className="text-lg font-semibold text-slate-900">
            Unable to load your products
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Please check your connection and try again.
          </p>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
            {isFetching ? "Retrying..." : "Try again"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0 bg-slate-50 px-4 sm:px-6 lg:px-8 ">
      <div className="mx-auto max-w-7xl">
        <SellerHeroCard
          eyebrow="Seller Center"
          title="Products"
          description="Manage your listings, monitor product availability, and keep your store up to date."
          icon={ShoppingBag}
          rightContent={
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isFetching}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
                />
                {isFetching ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          }
        />

        {notice && (
          <div
            role={notice.type === "error" ? "alert" : "status"}
            className={`mb-6 flex items-start gap-3 rounded-xl border p-4 ${
              notice.type === "success"
                ? "border-emerald-200 bg-emerald-50"
                : "border-red-200 bg-red-50"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            )}

            <p
              className={`flex-1 text-sm ${
                notice.type === "success" ? "text-emerald-800" : "text-red-700"
              }`}
            >
              {notice.message}
            </p>

            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 transition hover:bg-black/5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {queryError && products.length > 0 && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />

            <div className="flex-1">
              <p className="text-sm font-medium text-amber-900">
                We couldn't refresh your products.
              </p>
              <p className="mt-1 text-sm text-amber-800">
                Your previously loaded products are still displayed.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isFetching}
              className="text-sm font-semibold text-amber-900 underline underline-offset-2 disabled:opacity-60"
            >
              Retry
            </button>
          </div>
        )}

        {/* Product statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
                <Package className="h-5 w-5 text-emerald-700" />
              </div>
              <span className="text-xs font-medium text-slate-400">
                All listings
              </span>
            </div>
            <p className="mt-5 text-2xl font-bold text-slate-900">
              {products.length}
            </p>
            <p className="mt-1 text-sm text-slate-500">Total products</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              </div>
              <span className="text-xs font-medium text-emerald-700">
                Live listings
              </span>
            </div>
            <p className="mt-5 text-2xl font-bold text-slate-900">
              {availableCount}
            </p>
            <p className="mt-1 text-sm text-slate-500">Available for sale</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50">
                <Clock className="h-5 w-5 text-amber-700" />
              </div>
              <span className="text-xs font-medium text-amber-700">
                Awaiting review
              </span>
            </div>
            <p className="mt-5 text-2xl font-bold text-slate-900">
              {pendingCount}
            </p>
            <p className="mt-1 text-sm text-slate-500">Pending approval</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
                <Boxes className="h-5 w-5 text-red-600" />
              </div>
              <span className="text-xs font-medium text-red-600">
                Restock needed
              </span>
            </div>
            <p className="mt-5 text-2xl font-bold text-slate-900">
              {outOfStockCount}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Approved but out of stock
            </p>
          </div>
        </div>

        {/* Product list */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Your listings
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredProducts.length}{" "}
                  {filteredProducts.length === 1 ? "product" : "products"}{" "}
                  displayed
                </p>
              </div>

              <div className="relative w-full lg:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search products or categories..."
                  aria-label="Search products or categories"
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                    filter === option.value
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
                  }`}
                >
                  {option.label}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      filter === option.value
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {option.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {products.length === 0 ? (
            <div className="px-6 py-16 text-center sm:py-20">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
                <Package className="h-8 w-8 text-emerald-700" />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-slate-900">
                Your store is ready for its first product
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Add your first product to start building your catalog and
                selling to customers.
              </p>

              <Link
                href="/dashboard/seller/products/new"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                <Plus className="h-4 w-4" />
                Add your first product
              </Link>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                <Search className="h-6 w-6 text-slate-500" />
              </div>

              <h3 className="mt-4 text-base font-semibold text-slate-900">
                No matching products
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Try a different search term or select another filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setFilter("ALL");
                  setSearchTerm("");
                }}
                className="mt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredProducts.map((product) => {
                const status = getProductStatus(product);

                const primaryImage =
                  product.images?.find((image) => image.isPrimary)?.url ??
                  product.imageUrl;

                const imageUrl = primaryImage
                  ? getImageUrl(primaryImage)
                  : null;

                const categoryName =
                  typeof product.category === "string"
                    ? product.category
                    : product.category?.name || "Uncategorized";

                return (
                  <article
                    key={product.id}
                    className="flex flex-col gap-4 p-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:p-5 lg:p-6"
                  >
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={product.title}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ImageIcon className="h-8 w-8 text-slate-300" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-words text-base font-semibold text-slate-900">
                          {product.title}
                        </h3>

                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        {categoryName}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                        <span className="text-slate-500">
                          Stock:{" "}
                          <span
                            className={`font-semibold ${
                              product.stock <= 0
                                ? "text-red-600"
                                : "text-slate-800"
                            }`}
                          >
                            {product.stock}
                          </span>
                        </span>

                        <span className="font-semibold text-slate-900">
                          {formatPrice(product.price)}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                      <Link
                        href={`/dashboard/seller/products/${product.id}/edit`}
                        aria-label={`Edit ${product.title}`}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
                      >
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          setNotice(null);
                          setDeletingProduct(product);
                        }}
                        disabled={deletingId === product.id}
                        aria-label={`Delete ${product.title}`}
                        className="inline-flex items-center justify-center rounded-lg border border-red-100 bg-white p-2.5 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId === product.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {products.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-slate-500">
            <p>
              {rejectedCount} rejected · {unavailableCount} unavailable
            </p>
            <p>
              {isFetching
                ? "Updating product list..."
                : "Your product list is up to date."}
            </p>
          </div>
        )}
      </div>

      {deletingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && deletingId === null) {
              setDeletingProduct(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50">
              <Trash2 className="h-6 w-6 text-red-600" />
            </div>

            <h2
              id="delete-product-title"
              className="mt-5 text-lg font-bold text-slate-900"
            >
              Delete this product?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">
                {deletingProduct.title}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                disabled={deletingId !== null}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Keep product
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deletingId !== null}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingId !== null ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Ban className="h-4 w-4" />
                    Delete product
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
