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
  Clock,
  Boxes,
} from "lucide-react";

import SellerHeroCard from "@/components/cards/sellerHeroCard";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";

import { useMyProducts } from "@/features/product/hooks/useMyProducts";
import { useDeleteProduct } from "@/features/product/hooks/useDeleteProduct";

import { getImageUrl } from "@/lib/imageUrl";
import type { Product } from "@/features/product/types";

type ProductFilter =
  | "ALL"
  | "AVAILABLE"
  | "PENDING"
  | "REJECTED"
  | "OUT_OF_STOCK"
  | "UNAVAILABLE";

type ModalState = {
  message: string;
  singleButton: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
};

const currencyFormatter = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
});

const formatPrice = (price: number | string) => {
  const amount = Number(price);

  return Number.isFinite(amount) ? currencyFormatter.format(amount) : "GH₵0.00";
};

function getProductStatus(product: Product) {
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

function getCategoryName(product: Product) {
  return typeof product.category === "string"
    ? product.category
    : product.category?.name || "Uncategorized";
}

export default function SellerProductsPage() {
  const {
    data: products = [],
    isLoading,
    isFetching,
    error: queryError,
    refetch,
  } = useMyProducts();

  const deleteMutation = useDeleteProduct();

  const [filter, setFilter] = useState<ProductFilter>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [modal, setModal] = useState<ModalState | null>(null);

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
    const search = searchTerm.trim().toLowerCase();

    return products.filter((product) => {
      const matchesFilter =
        filter === "ALL" || getProductStatus(product).filter === filter;

      const matchesSearch =
        !search ||
        product.title.toLowerCase().includes(search) ||
        getCategoryName(product).toLowerCase().includes(search);

      return matchesFilter && matchesSearch;
    });
  }, [products, filter, searchTerm]);

  const filterOptions: {
    label: string;
    value: ProductFilter;
    count: number;
  }[] = [
    { label: "All", value: "ALL", count: products.length },
    { label: "Available", value: "AVAILABLE", count: availableCount },
    { label: "Pending", value: "PENDING", count: pendingCount },
    { label: "Rejected", value: "REJECTED", count: rejectedCount },
    { label: "Out of stock", value: "OUT_OF_STOCK", count: outOfStockCount },
    { label: "Unavailable", value: "UNAVAILABLE", count: unavailableCount },
  ];

  const handleRefresh = async () => {
    try {
      const result = await refetch();

      if (result.error) {
        setModal({
          message: "Unable to refresh your products. Please try again.",
          singleButton: true,
          onConfirm: () => setModal(null),
        });
      }
    } catch {
      setModal({
        message: "Unable to refresh your products. Please try again.",
        singleButton: true,
        onConfirm: () => setModal(null),
      });
    }
  };

  const handleDelete = async (product: Product) => {
    setModal(null);

    try {
      await deleteMutation.mutateAsync(product.id);

      setModal({
        message: `"${product.title}" was deleted successfully.`,
        singleButton: true,
        onConfirm: () => setModal(null),
      });
    } catch (error) {
      console.error("Failed to delete product:", error);

      setModal({
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete this product. Please try again.",
        singleButton: true,
        onConfirm: () => setModal(null),
      });
    }
  };

  const confirmDelete = (product: Product) => {
    setModal({
      message: `Are you sure you want to delete "${product.title}"? This action cannot be undone.`,
      singleButton: false,
      onConfirm: () => handleDelete(product),
      onCancel: () => setModal(null),
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
        <p className="text-sm text-slate-500">Loading products...</p>
      </div>
    );
  }

  if (queryError && products.length === 0) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center bg-slate-50 px-4">
        <AlertCircle className="mb-3 h-10 w-10 text-red-500" />

        <h2 className="font-semibold text-slate-900">
          Unable to load products
        </h2>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isFetching}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="min-w-0 bg-slate-50 ">
      <div className="mx-auto max-w-7xl">
        <SellerHeroCard
          eyebrow="Seller Center"
          title="Products"
          description="Manage your store listings."
          icon={ShoppingBag}
          rightContent={
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isFetching}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
              {isFetching ? "Refreshing..." : "Refresh"}
            </button>
          }
        />

        {queryError && products.length > 0 && (
          <p className="mb-4 text-sm text-amber-700">
            Unable to refresh. Showing previously loaded products.
          </p>
        )}

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard
            label="Total products"
            value={products.length}
            icon={Package}
            iconClass="bg-emerald-50 text-emerald-700"
          />

          <StatCard
            label="Available"
            value={availableCount}
            icon={CheckCircle2}
            iconClass="bg-emerald-50 text-emerald-700"
          />

          <StatCard
            label="Pending approval"
            value={pendingCount}
            icon={Clock}
            iconClass="bg-amber-50 text-amber-700"
          />

          <StatCard
            label="Out of stock"
            value={outOfStockCount}
            icon={Boxes}
            iconClass="bg-red-50 text-red-600"
          />
        </div>

        {/* Products */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Your listings
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {filteredProducts.length}{" "}
                  {filteredProducts.length === 1 ? "product" : "products"}
                </p>
              </div>

              <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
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
                      ? "bg-emerald-700 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50"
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
            <div className="rounded-xl border border-dashed border-slate-300 px-4 py-12 text-center">
              <Package className="mx-auto h-10 w-10 text-emerald-700" />

              <h3 className="mt-4 font-semibold text-slate-900">
                No products yet
              </h3>

              <Link href="/dashboard/seller/products/new">
                <Button className="mt-5" variant="special">
                  <Plus className="h-4 w-4" />
                  Add product
                </Button>
              </Link>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-12 text-center">
              <Search className="mx-auto h-8 w-8 text-slate-400" />

              <h3 className="mt-3 font-semibold text-slate-900">
                No matching products
              </h3>

              <button
                type="button"
                onClick={() => {
                  setFilter("ALL");
                  setSearchTerm("");
                }}
                className="mt-3 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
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

                return (
                  <article
                    key={product.id}
                    className="flex flex-col gap-4 rounded-lg p-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
                  >
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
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
                        {getCategoryName(product)}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-5 text-sm">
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
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
                      >
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => confirmDelete(product)}
                        disabled={deleteMutation.isPending}
                        aria-label={`Delete ${product.title}`}
                        className="inline-flex items-center justify-center rounded-lg border border-red-100 bg-white p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {deleteMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (<div className="flex gap-2 justify-center items-center">
                          <Trash2 className="h-4 w-4" />
                          Delete
                          </div>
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
          <div className="mt-5 flex flex-wrap justify-between gap-3 px-1 text-xs text-slate-500">
            <p>
              {rejectedCount} rejected · {unavailableCount} unavailable
            </p>

            <p>{isFetching ? "Updating..." : "Product list is up to date."}</p>
          </div>
        )}
      </div>

      {modal && (
        <Modal
          message={modal.message}
          singleButton={modal.singleButton}
          onConfirm={modal.onConfirm}
          onCancel={modal.onCancel}
        />
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  iconClass,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  iconClass: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
      >
        <Icon size={19} />
      </div>

      <div className="min-w-0">
        <p className="text-xl font-bold text-slate-900">{value}</p>
        <p className="text-xs font-medium text-slate-500 md:text-sm">{label}</p>
      </div>
    </div>
  );
}
