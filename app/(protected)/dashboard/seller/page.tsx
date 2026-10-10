"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Edit,
  Eye,
  Package,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  TrendingDown,
} from "lucide-react";

import { useAuth } from "@/contexts/auth/authContext";
import { deleteProduct, getMyProducts } from "@/features/product/services/prod";
import { getImageUrl } from "@/lib/imageUrl";

type Product = {
  id: number;
  title: string;
  price: number | string;
  stock: number;
  available: boolean;
  imageUrl: string;
  category?: {
    id: number;
    name: string;
  };
};

export default function SellerDashboardPage() {
  const { user } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchProducts = async () => {
    try {
      const data = await getMyProducts();
      setProducts(data);
    } catch (error) {
      console.error("Failed to fetch seller products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const isSeller = user?.role === "SELLER" || user?.role === "ADMIN";

  const totalProducts = products.length;

  const totalStock = useMemo(() => {
    return products.reduce((total, product) => total + product.stock, 0);
  }, [products]);

  const lowStockProducts = useMemo(() => {
    return products.filter((product) => product.stock > 0 && product.stock < 5);
  }, [products]);

  const unavailableProducts = useMemo(() => {
    return products.filter(
      (product) => !product.available || product.stock === 0,
    );
  }, [products]);

  const activeProducts = useMemo(() => {
    return products.filter((product) => product.available && product.stock > 0);
  }, [products]);

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await deleteProduct(id);

      setProducts((current) => current.filter((product) => product.id !== id));
    } catch (error) {
      console.error("Failed to delete product:", error);
      alert("Failed to delete product.");
    } finally {
      setDeletingId(null);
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
                You need an approved seller account before you can access the
                Seller Center and manage products.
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

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {/* Header */}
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
                {user?.name ? `, ${user.name.split(" ")[0]}` : ""}. Manage your
                products, inventory, and store activity from here.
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

        {/* Stats */}
        <section className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          {statCards.map(
            ({ label, value, description, icon: Icon, iconStyle }) => (
              <div
                key={label}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5"
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${iconStyle}`}
                  >
                    <Icon size={20} />
                  </div>

                  {label === "Products Listed" && !loading && (
                    <span className="hidden rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 sm:inline-flex">
                      {activeProducts.length} active
                    </span>
                  )}
                </div>

                <p className="mt-4 text-xl font-black text-slate-900 sm:text-2xl">
                  {loading ? "—" : value}
                </p>

                <p className="mt-1 text-xs font-semibold text-slate-800 sm:text-sm">
                  {label}
                </p>

                <p className="mt-1 text-[10px] leading-4 text-slate-400 sm:text-xs">
                  {description}
                </p>
              </div>
            ),
          )}
        </section>

        {/* Products */}
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          {/* Section Header */}
          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  My Products
                </h2>

                {!loading && products.length > 0 && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                    {products.length}
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Manage the products listed in your store.
              </p>
            </div>

            <Link
              href="/dashboard/seller/products"
              className="inline-flex w-fit items-center gap-1.5 text-sm font-bold text-emerald-700 transition hover:text-emerald-800"
            >
              View all products
              <ArrowRight size={15} />
            </Link>
          </div>

          {/* Loading */}
          {loading && (
            <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 sm:gap-4 sm:p-6">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border border-slate-100"
                >
                  <div className="aspect-square animate-pulse bg-slate-100" />

                  <div className="space-y-2 p-4">
                    <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
                    <div className="h-4 w-2/5 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty */}
          {!loading && products.length === 0 && (
            <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
                <Package size={34} className="text-emerald-600" />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                No products yet
              </h3>

              <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
                Start building your store by adding your first product. Your
                listings will appear here once they&apos;re created.
              </p>

              <Link
                href="/dashboard/seller/products/new"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
              >
                <Plus size={17} />
                Add Your First Product
              </Link>
            </div>
          )}

          {/* Products */}
          {!loading && products.length > 0 && (
            <>
              {/* Desktop */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Product
                      </th>

                      <th className="px-6 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Category
                      </th>

                      <th className="px-6 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Price
                      </th>

                      <th className="px-6 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Stock
                      </th>

                      <th className="px-6 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Status
                      </th>

                      <th className="px-6 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {products.slice(0, 8).map((product) => (
                      <tr
                        key={product.id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                              {product.imageUrl ? (
                                <img
                                  src={getImageUrl(product.imageUrl)}
                                  alt={product.title}
                                  className="h-full w-full object-cover transition duration-300 hover:scale-105"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center">
                                  <Package
                                    size={18}
                                    className="text-slate-400"
                                  />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="max-w-[220px] truncate font-bold text-slate-900">
                                {product.title}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                Product #{product.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-slate-500">
                          {product.category?.name ?? "—"}
                        </td>

                        <td className="px-6 py-4 font-bold text-slate-900">
                          GH₵ {Number(product.price).toLocaleString()}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`font-semibold ${
                              product.stock === 0
                                ? "text-red-500"
                                : product.stock < 5
                                  ? "text-amber-600"
                                  : "text-slate-700"
                            }`}
                          >
                            {product.stock}
                          </span>

                          {product.stock > 0 && product.stock < 5 && (
                            <span className="ml-2 text-[10px] font-semibold text-amber-600">
                              Low
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                              product.available && product.stock > 0
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {product.available && product.stock > 0
                              ? "Active"
                              : "Unavailable"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-1">
                            <Link
                              href={`/shop/products/${product.id}`}
                              title="View product"
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                            >
                              <Eye size={16} />
                            </Link>

                            <Link
                              href={`/dashboard/seller/products/${product.id}/edit`}
                              title="Edit product"
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                            >
                              <Edit size={16} />
                            </Link>

                            <button
                              type="button"
                              title="Delete product"
                              disabled={deletingId === product.id}
                              onClick={() => handleDelete(product.id)}
                              className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {deletingId === product.id ? (
                                <span className="block h-4 w-4 animate-spin rounded-full border-2 border-red-200 border-t-red-500" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile */}
              <div className="space-y-3 p-4 md:hidden">
                {products.slice(0, 8).map((product) => (
                  <div
                    key={product.id}
                    className="rounded-2xl border border-slate-100 bg-white p-3.5 transition hover:border-emerald-100"
                  >
                    <div className="flex gap-3">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                        {product.imageUrl ? (
                          <img
                            src={getImageUrl(product.imageUrl)}
                            alt={product.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <Package size={20} className="text-slate-400" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate font-bold text-slate-900">
                              {product.title}
                            </h3>

                            <p className="mt-1 truncate text-xs text-slate-500">
                              {product.category?.name ?? "Uncategorized"}
                            </p>
                          </div>

                          <span
                            className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${
                              product.available && product.stock > 0
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {product.available && product.stock > 0
                              ? "Active"
                              : "Unavailable"}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div>
                            <p className="font-bold text-slate-900">
                              GH₵ {Number(product.price).toLocaleString()}
                            </p>

                            <p
                              className={`mt-1 text-xs font-medium ${
                                product.stock === 0
                                  ? "text-red-500"
                                  : product.stock < 5
                                    ? "text-amber-600"
                                    : "text-slate-500"
                              }`}
                            >
                              {product.stock}{" "}
                              {product.stock === 1 ? "item" : "items"} in stock
                            </p>
                          </div>

                          <div className="flex gap-1">
                            <Link
                              href={`/shop/product/${product.id}`}
                              title="View"
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                            >
                              <Eye size={16} />
                            </Link>

                            <Link
                              href={`/dashboard/seller/products/${product.id}/edit`}
                              title="Edit"
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                            >
                              <Edit size={16} />
                            </Link>

                            <button
                              type="button"
                              title="Delete"
                              disabled={deletingId === product.id}
                              onClick={() => handleDelete(product.id)}
                              className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              {deletingId === product.id ? (
                                <span className="block h-4 w-4 animate-spin rounded-full border-2 border-red-200 border-t-red-500" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {products.length > 8 && (
                <div className="border-t border-slate-100 px-5 py-4 text-center sm:px-6">
                  <Link
                    href="/dashboard/seller/products"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 transition hover:text-emerald-800"
                  >
                    View all {products.length} products
                    <ArrowRight size={15} />
                  </Link>
                </div>
              )}
            </>
          )}
        </section>

        {/* Quick Actions */}
        <section className="mt-8">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900">Quick Actions</h2>

            <p className="mt-1 text-sm text-slate-500">
              Common seller tasks at your fingertips.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link
              href="/dashboard/seller/products/new"
              className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 transition group-hover:bg-emerald-100">
                  <Plus size={20} className="text-emerald-700" />
                </div>

                <div className="min-w-0">
                  <p className="font-bold text-slate-900">Add Product</p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    List a new product in your store
                  </p>
                </div>
              </div>
            </Link>

            <Link
              href="/dashboard/seller/products"
              className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 transition group-hover:bg-blue-100">
                  <Package size={20} className="text-blue-700" />
                </div>

                <div className="min-w-0">
                  <p className="font-bold text-slate-900">Manage Products</p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    View, edit, or remove your listings
                  </p>
                </div>
              </div>
            </Link>

            <Link
              href="/dashboard/seller/orders"
              className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 transition group-hover:bg-violet-100">
                  <ShoppingBag size={20} className="text-violet-700" />
                </div>

                <div className="min-w-0">
                  <p className="font-bold text-slate-900">Orders</p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    View and manage customer orders
                  </p>
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* Seller Tip */}
        <section className="mt-6 rounded-2xl bg-slate-900 p-6 text-white sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Seller Tip
              </p>

              <h2 className="mt-1 text-lg font-bold sm:text-xl">
                Keep your inventory up to date.
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                Accurate stock levels help prevent overselling and give
                customers a better shopping experience.
              </p>
            </div>

            <Link
              href="/dashboard/seller/products"
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              Manage Inventory
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
