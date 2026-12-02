"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Package,
  ShoppingBag,
  TrendingDown,
} from "lucide-react";

import { useAuth } from "@/contexts/auth/authContext";
import { useMyProducts } from "@/features/product/hooks/useMyProducts";
import { useDeleteProduct } from "@/features/product/hooks/useDeleteProduct";

import { getImageUrl } from "@/lib/imageUrl";

import SellerHeroCard from "@/components/cards/sellerHeroCard";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";

import type { Product } from "@/features/product/types";

type ModalState = {
  message: string;
  singleButton?: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
};

export default function SellerDashboardPage() {
  const { user } = useAuth();

  const { data: products = [], isLoading, isError, refetch } = useMyProducts();

  const deleteMutation = useDeleteProduct();

  const [modal, setModal] = useState<ModalState | null>(null);

  const isSeller = user?.role === "SELLER" || user?.role === "ADMIN";

  const totalProducts = products.length;

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0,
  );

  const lowStockProducts = products.filter(
    (product) => product.stock > 0 && product.stock < 5,
  ).length;

  const unavailableProducts = products.filter(
    (product) => !product.available || product.stock === 0,
  ).length;

  const handleDelete = (product: Product) => {
    setModal({
      message: `Delete "${product.title}"? This action cannot be undone.`,
      onConfirm: () => {
        setModal(null);

        deleteMutation.mutate(product.id, {
          onSuccess: () => {
            setModal({
              message: "Product deleted successfully.",
              singleButton: true,
              onConfirm: () => setModal(null),
            });
          },
          onError: () => {
            setModal({
              message: "Unable to delete product. Please try again.",
              singleButton: true,
              onConfirm: () => setModal(null),
            });
          },
        });
      },
      onCancel: () => setModal(null),
    });
  };

  if (!isSeller) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center px-5 py-10">
        <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50">
            <AlertCircle size={30} className="text-amber-600" />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Seller Access Required
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Apply for a seller account to access the Seller Center.
          </p>

          <Link
            href="/dashboard/seller-request"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Apply Now
            <ArrowRight size={16} />
          </Link>
        </section>
      </main>
    );
  }

  const statCards = [
    {
      label: "Products",
      value: totalProducts,
      icon: Package,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
    },
    {
      label: "Total Stock",
      value: totalStock,
      icon: ShoppingBag,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
    },
    {
      label: "Low Stock",
      value: lowStockProducts,
      icon: TrendingDown,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-700",
    },
    {
      label: "Unavailable",
      value: unavailableProducts,
      icon: AlertCircle,
      iconBg: "bg-red-50",
      iconColor: "text-red-600",
    },
  ];

  return (
    <div className="min-h-full">
      {modal && (
        <Modal
          message={modal.message}
          singleButton={false}
          open={!!modal}
          onConfirm={modal.onConfirm}
          onCancel={modal.onCancel}
        />
      )}

      <SellerHeroCard
        eyebrow="Seller Center"
        title="Overview"
        description={`Welcome back${user?.name ? `, ${user.name.split(" ")[0]}` : ""}. Manage your store and inventory.`}
        icon={BarChart3}
        rightContent={
          <div className="hidden rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm sm:block">
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-100/70">
              Store Status
            </p>

            <div className="mt-2 flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
              <span className="text-sm font-semibold text-white">
                {isLoading ? "Loading..." : "Active"}
              </span>
            </div>
          </div>
        }
      />

      <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, iconBg, iconColor }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBg}`}
            >
              <Icon size={19} className={iconColor} />
            </div>

            <p className="mt-4 text-xl font-bold text-slate-900">
              {isLoading ? "—" : value}
            </p>

            <p className="mt-1 text-sm font-medium text-slate-500">{label}</p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900">Your Products</h2>

          <Link
            href="/dashboard/seller/products"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
          >
            Manage All
            <ArrowRight size={15} />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-52 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="py-10 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-red-400" />

            <p className="mt-3 text-sm text-slate-600">
              Unable to load products.
            </p>

            <Button
              className="mt-4"
              variant="special"
              onClick={() => void refetch()}
            >
              Try Again
            </Button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-slate-300" />

            <h3 className="mt-3 font-bold text-slate-900">No products yet</h3>

            <Link href="/dashboard/seller/products">
              <Button className="mt-4" variant="special">
                Add Products
                <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {products.slice(0, 6).map((product) => (
              <div
                key={product.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
                  <Image
                    src={getImageUrl(product.imageUrl)}
                    alt={product.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {product.title}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {product.category?.name ?? "Uncategorized"}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                        product.available && product.stock > 0
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {product.available && product.stock > 0
                        ? "Active"
                        : "Inactive"}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-900">
                      ₵{Number(product.price || 0).toLocaleString("en-GH")}
                    </span>

                    <span className="text-slate-500">
                      {product.stock} in stock
                    </span>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Link
                      href={`/dashboard/seller/products/${product.id}/edit`}
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-center text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-700"
                    >
                      Edit
                    </Link>

                    <button
                      type="button"
                      disabled={deleteMutation.isPending}
                      onClick={() => handleDelete(product)}
                      className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
