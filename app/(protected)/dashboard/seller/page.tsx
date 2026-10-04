"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Edit,
  Eye,
  Package,
  Plus,
  ShoppingBag,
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
  /*
   * Your backend roles should normally be uppercase:
   * USER, SELLER, ADMIN
   */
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
      <div className="min-h-[70vh] px-4 py-10 lg:px-20">
        <div className="mx-auto max-w-lg rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-yellow-50">
            <AlertCircle className="text-yellow-600" size={28} />
          </div>
          <h2 className="text-xl font-bold text-gray-900">
            Seller Access Required
          </h2>
          <p className="mt-2 text-sm leading-6 text-gray-500">
            You need an approved seller account to access the seller dashboard.
          </p>
          <Link
            href="/seller-request"
            className="mt-6 inline-flex rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Apply to Become a Seller
          </Link>
        </div>
      </div>
    );
  }
  const statCards = [
    {
      label: "Products Listed",
      value: totalProducts,
      description: "Total products in your store",
      icon: Package,
      iconStyle: "bg-purple-50 text-purple-600",
    },
    {
      label: "Total Stock",
      value: totalStock,
      description: "Items currently in inventory",
      icon: ShoppingBag,
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      label: "Low Stock",
      value: lowStockProducts.length,
      description: "Products below 5 items",
      icon: TrendingDown,
      iconStyle: "bg-yellow-50 text-yellow-600",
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
    <div className="min-h-screen bg-gray-50 px-4 py-6 lg:px-20 lg:py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <Link
              href="/dashboard"
              className="text-gray-500 transition hover:text-emerald-700"
            >
              My Account
            </Link>
            <span className="text-gray-300">/</span>
            <span className="font-medium text-gray-800">Seller Dashboard</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 lg:text-3xl">
            Seller Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back
            {user?.name ? `, ${user.name.split(" ")[0]}` : ""}. Manage your
            products and inventory from here.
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
      {/* Stats */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(
          ({ label, value, description, icon: Icon, iconStyle }) => (
            <div
              key={label}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div
                className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${iconStyle}`}
              >
                <Icon size={20} />
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? "—" : value}
              </p>
              <p className="mt-1 text-sm font-medium text-gray-800">{label}</p>
              <p className="mt-1 text-xs text-gray-500">{description}</p>
            </div>
          ),
        )}
      </div>
      {/* Main products section */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Section header */}
        <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">My Products</h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage the products listed in your store.
            </p>
          </div>
          <Link
            href="/dashboard/seller/products"
            className="text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
          >
            View all products →
          </Link>
        </div>
        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center px-6 py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
            <p className="mt-4 text-sm text-gray-500">
              Loading your products...
            </p>
          </div>
        )}
        {/* Empty */}
        {!loading && products.length === 0 && (
          <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-50">
              <Package size={30} className="text-gray-400" />
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              No products yet
            </h3>
            <p className="mt-1 max-w-sm text-sm leading-6 text-gray-500">
              Start building your store by adding your first product.
            </p>
            <Link
              href="/dashboard/seller/products/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              <Plus size={17} />
              Add Your First Product
            </Link>
          </div>
        )}
        {/* Products */}
        {!loading && products.length > 0 && (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Stock
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.slice(0, 8).map((product) => (
                    <tr
                      key={product.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                            {product.imageUrl ? (
                              <img
                                src={getImageUrl(product.imageUrl)}
                                alt={product.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <Package size={18} className="text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate font-semibold text-gray-900">
                              {product.title}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              Product #{product.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {product.category?.name ?? "—"}
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-900">
                        ₵{Number(product.price).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`font-medium ${
                            product.stock === 0
                              ? "text-red-500"
                              : product.stock < 5
                                ? "text-yellow-600"
                                : "text-gray-700"
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            product.available
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {product.available ? "Active" : "Unavailable"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-1">
                          <Link
                            href={`/product/${product.id}`}
                            title="View product"
                            className="rounded-lg p-2 transition hover:bg-gray-100"
                          >
                            <Eye size={16} className="text-gray-500" />
                          </Link>
                          <Link
                            href={`/dashboard/seller/products/${product.id}/edit`}
                            title="Edit product"
                            className="rounded-lg p-2 transition hover:bg-gray-100"
                          >
                            <Edit size={16} className="text-gray-500" />
                          </Link>
                          <button
                            type="button"
                            title="Delete product"
                            disabled={deletingId === product.id}
                            onClick={() => handleDelete(product.id)}
                            className="rounded-lg p-2 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={16} className="text-red-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile cards */}
            <div className="space-y-3 p-4 md:hidden">
              {products.slice(0, 8).map((product) => (
                <div
                  key={product.id}
                  className="rounded-xl border border-gray-100 p-4"
                >
                  <div className="flex gap-3">
                    <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Package size={20} className="text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-gray-900">
                            {product.title}
                          </h3>
                          <p className="mt-1 text-xs text-gray-500">
                            {product.category?.name ?? "Uncategorized"}
                          </p>
                        </div>
                        <span
                          className={`flex-shrink-0 rounded-full px-2 py-1 text-[11px] font-medium ${
                            product.available
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {product.available ? "Active" : "Unavailable"}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">
                            ₵{Number(product.price).toLocaleString()}
                          </p>
                          <p
                            className={`mt-1 text-xs ${
                              product.stock === 0
                                ? "text-red-500"
                                : product.stock < 5
                                  ? "text-yellow-600"
                                  : "text-gray-500"
                            }`}
                          >
                            {product.stock} in stock
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Link
                            href={`/product/${product.id}`}
                            className="rounded-lg p-2 hover:bg-gray-100"
                          >
                            <Eye size={16} className="text-gray-500" />
                          </Link>
                          <Link
                            href={`/dashboard/seller/products/${product.id}/edit`}
                            className="rounded-lg p-2 hover:bg-gray-100"
                          >
                            <Edit size={16} className="text-gray-500" />
                          </Link>
                          <button
                            type="button"
                            disabled={deletingId === product.id}
                            onClick={() => handleDelete(product.id)}
                            className="rounded-lg p-2 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={16} className="text-red-500" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {products.length > 8 && (
              <div className="border-t border-gray-100 px-6 py-4 text-center">
                <Link
                  href="/dashboard/seller/products"
                  className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  View all {products.length} products
                </Link>
              </div>
            )}
          </>
        )}
      </div>
      {/* Quick actions */}
      <div className="mt-6">
        <h2 className="mb-3 text-sm font-semibold text-gray-900">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link
            href="/dashboard/seller/products/new"
            className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
              <Plus size={19} className="text-emerald-700" />
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900">Add Product</p>

              <p className="mt-1 text-xs text-gray-500">
                List a new product in your store
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard/seller/products"
            className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
              <Package size={19} className="text-blue-700" />
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900">
                Manage Products
              </p>

              <p className="mt-1 text-xs text-gray-500">
                View, edit, or remove your listings
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard/seller/orders"
            className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50">
              <ShoppingBag size={19} className="text-purple-700" />
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900">Orders</p>

              <p className="mt-1 text-xs text-gray-500">
                View and manage customer orders
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
