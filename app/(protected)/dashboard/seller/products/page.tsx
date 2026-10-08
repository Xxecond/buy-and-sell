"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  ImageIcon,
  Loader2,
  ShoppingBag,
} from "lucide-react";
import { getMyProducts, deleteProduct } from "@/features/product/services/prod";
import { getImageUrl } from "@/lib/imageUrl";
interface ProductImage {
  id: number;
  url: string;
  isPrimary: boolean;
  sortOrder: number;
}
interface ProductCategory {
  id: number;
  name: string;
}
interface SellerProduct {
  id: number;
  title: string;
  price: number | string;
  stock: number;
  imageUrl?: string;
  available: boolean;
  category?: ProductCategory;
  images?: ProductImage[];
}
export default function SellerProductsPage() {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await getMyProducts();
      setProducts(data);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchProducts();
  }, []);
  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?",
    );
    if (!confirmed) return;
    try {
      setDeletingId(id);
      await deleteProduct(id);
      setProducts((currentProducts) =>
        currentProducts.filter((product) => product.id !== id),
      );
    } catch (error) {
      console.error("Failed to delete product:", error);
      alert("Failed to delete product.");
    } finally {
      setDeletingId(null);
    }
  };
  /* ==========================================
     LOADING
  ========================================== */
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
        {/* ==========================================
            HEADER
        ========================================== */}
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
        {/* ==========================================
            STATS
        ========================================== */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
                <ShoppingBag size={18} className="text-emerald-700" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Products</p>
                <p className="text-lg font-bold text-gray-900">
                  {products.length}
                </p>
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
        {/* ==========================================
            EMPTY STATE
        ========================================== */}
        {products.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm sm:p-16">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
              <Package size={30} className="text-emerald-700" />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-gray-900">
              No products yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              You haven&apos;t added any products to your store yet. Add your
              first product and start building your catalog.
            </p>
            <Link
              href="/dashboard/seller/products/new"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              <Plus size={18} />
              Add your first product
            </Link>
          </div>
        ) : (
          /* ==========================================
             PRODUCT LIST
          ========================================== */
          <div className="space-y-4">
            {products.map((product) => {
              const primaryImage =
                product.images?.find((image) => image.isPrimary)?.url ||
                product.images?.[0]?.url ||
                product.imageUrl;
              const imageCount =
                product.images?.length || (product.imageUrl ? 1 : 0);
              const outOfStock = product.stock <= 0;
              return (
                <div
                  key={product.id}
                  className="group rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    {/* Product image */}
                    <Link
                      href={`/shop/product/${product.id}`}
                      className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:h-28 sm:w-28"
                    >
                      {primaryImage ? (
                        <img
                          src={getImageUrl(primaryImage)}
                          alt={product.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ImageIcon size={26} className="text-gray-300" />
                        </div>
                      )}
                      {imageCount > 1 && (
                        <span className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2 py-1 text-[10px] font-medium text-white">
                          {imageCount} photos
                        </span>
                      )}
                    </Link>
                    {/* Product details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="line-clamp-2 text-base font-semibold text-gray-900 sm:text-lg">
                            {product.title}
                          </h2>
                          {product.category?.name && (
                            <p className="mt-1 text-sm text-gray-500">
                              {product.category.name}
                            </p>
                          )}
                        </div>
                        {/* Status */}
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            outOfStock
                              ? "bg-red-50 text-red-600"
                              : product.available
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-yellow-50 text-yellow-700"
                          }`}
                        >
                          {outOfStock
                            ? "Out of stock"
                            : product.available
                              ? "Available"
                              : "Pending approval"}
                        </span>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                        <div>
                          <p className="text-xs text-gray-400">Price</p>
                          <p className="font-bold text-gray-900">
                            GH₵
                            {Number(product.price).toLocaleString("en-GH")}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400">Stock</p>
                          <p
                            className={`font-semibold ${
                              outOfStock ? "text-red-600" : "text-gray-800"
                            }`}
                          >
                            {product.stock}
                          </p>
                        </div>
                        {imageCount > 0 && (
                          <div>
                            <p className="text-xs text-gray-400">Images</p>
                            <p className="font-semibold text-gray-800">
                              {imageCount}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    {/* Actions */}
                    <div className="flex w-full gap-2 sm:w-auto sm:flex-col">
                      <Link
                        href={`/dashboard/seller/products/${product.id}/edit`}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 sm:flex-none"
                      >
                        <Pencil size={16} />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(product.id)}
                        disabled={deletingId === product.id}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                      >
                        {deletingId === product.id ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            Deleting
                          </>
                        ) : (
                          <>
                            <Trash2 size={16} />
                            Delete
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
