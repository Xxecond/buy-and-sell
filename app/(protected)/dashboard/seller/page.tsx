"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Package,
  Plus,
  ShoppingBag,
  Store,
  TrendingDown,
} from "lucide-react";
import Image from "next/image";

import { useAuth } from "@/contexts/auth/authContext";
import { useMyProducts } from "@/features/product/hooks/useMyProducts";
import { useSellerRequest } from "@/features/seller/hooks/useSellerRequest";
import { deleteProduct } from "@/features/product/services/prod";
import { getImageUrl } from "@/lib/imageUrl";

export default function SellerDashboardPage() {
  const { user } = useAuth();
  const { data: products = [], isLoading: loadingProducts } = useMyProducts();
  const { data: sellerRequest, isLoading: loadingSellerRequest } = useSellerRequest(
    Boolean(user) && user?.role !== "SELLER" && user?.role !== "ADMIN",
  );

  const isSeller = user?.role === "SELLER" || user?.role === "ADMIN";

  const totalProducts = products.length;
  const totalStock = products.reduce((total, product) => total + Number(product.stock || 0), 0);
  const lowStockProducts = products.filter((product) => product.stock > 0 && product.stock < 5);
  const unavailableProducts = products.filter(
    (product) => !product.available || product.stock === 0,
  );
  const activeProducts = products.filter(
    (product) => product.available && product.stock > 0,
  );

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm("Are you sure you want to delete this product?");

    if (!confirmed) return;

    try {
      await deleteProduct(id);
    } catch (error) {
      console.error("Failed to delete product:", error);
      alert("Failed to delete product.");
    }
  };

  if (!isSeller) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-5 py-10 lg:px-8">
          <section className="w-full overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
            <div className="bg-gradient-to-br from-amber-50 via-white to-yellow-50 p-8 text-center sm:p-10">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
                <AlertCircle size={36} className="text-amber-600" />
              </div>

              <p className="mt-6 text-xs font-bold uppercase tracking-widest text-amber-700">
                Seller Center
              </p>

              <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Seller Access Required
              </h1>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600 sm:text-base">
                You need an approved seller account before you can access the Seller Center and manage products.
              </p>

              <Link
                href="/dashboard/seller/seller-request"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
              >
                Apply to Become a Seller
                <ArrowRight size={17} />
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const statCards = [
    {
      label: "Products Listed",
      value: totalProducts,
      description: "Products in your store",
      icon: Package,
      iconStyle: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Total Stock",
      value: totalStock,
      description: "Items in inventory",
      icon: ShoppingBag,
      iconStyle: "bg-blue-50 text-blue-700",
    },
    {
      label: "Low Stock",
      value: lowStockProducts.length,
      description: "Below 5 items",
      icon: TrendingDown,
      iconStyle: "bg-amber-50 text-amber-700",
    },
    {
      label: "Unavailable",
      value: unavailableProducts.length,
      description: "Out of stock or disabled",
      icon: AlertCircle,
      iconStyle: "bg-red-50 text-red-600",
    },
  ];

  const sellerStatus = sellerRequest?.status ?? null;
  const isSellerRequestPending = sellerStatus === "PENDING";

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-100/60 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm">
                <Link
                  href="/dashboard"
                  className="font-medium text-slate-500 transition hover:text-emerald-700"
                >
                  My Account
                </Link>

                <span className="text-slate-300">/</span>

                <span className="font-semibold text-slate-700">
                  Seller Center
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 sm:flex">
                  <Store size={23} className="text-emerald-700" />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                    Seller Center
                  </p>

                  <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                    Seller Dashboard
                  </h1>
                </div>
              </div>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Welcome back
                {user?.name ? `, ${user.name.split(" ")[0]}` : ""}. Manage your products, inventory, and store activity from here.
              </p>
            </div>

            <Link
              href="/dashboard/seller/products/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
            >
              <Plus size={18} />
              Add Product
            </Link>
          </div>
        </section>

        {isSellerRequestPending && !loadingSellerRequest ? (
          <div className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Your seller request is still pending review. You can continue updating your store profile once approved.
          </div>
        ) : null}

        <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {statCards.map(({ label, value, description, icon: Icon, iconStyle }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconStyle}`}>
                  <Icon size={20} />
                </div>
                <ArrowRight size={16} className="text-slate-400" />
              </div>

              <p className="mt-4 text-2xl font-black tracking-tight text-slate-900">{value}</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{label}</p>
              <p className="mt-1 text-xs text-slate-500">{description}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                Inventory
              </p>
              <h2 className="mt-2 text-xl font-black text-slate-900">Your Products</h2>
            </div>

            <Link
              href="/dashboard/seller/products"
              className="text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
            >
              Manage all
            </Link>
          </div>

          {loadingProducts ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-52 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
              <h3 className="mt-4 text-lg font-bold text-slate-900">No products yet</h3>
              <p className="mt-2 text-sm text-slate-500">Add your first product to get started.</p>
              <Link
                href="/dashboard/seller/products/new"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Create product
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {products.slice(0, 6).map((product) => (
                <div
                  key={product.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
                >
                  <div className="relative h-44 w-full overflow-hidden bg-slate-200">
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
                      <div>
                        <p className="text-base font-bold text-slate-900">{product.title}</p>
                        <p className="mt-1 text-xs text-slate-500">{product.category?.name ?? "Uncategorized"}</p>
                      </div>
                      <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${product.available && product.stock > 0 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>
                        {product.available && product.stock > 0 ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-900">₵{Number(product.price || 0).toLocaleString("en-GH")}</span>
                      <span className="text-slate-500">{product.stock} in stock</span>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <Link
                        href={`/dashboard/seller/products/${product.id}/edit`}
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-center text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-700"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(product.id)}
                        className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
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
    </main>
  );
}
