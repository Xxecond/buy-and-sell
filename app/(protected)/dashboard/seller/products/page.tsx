"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getMyProducts, deleteProduct } from "@/features/product/services/prod";
import { getImageUrl } from "@/lib/imageUrl";

export default function SellerProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchProducts = async () => {
    try {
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

  if (loading) {
    return (
      <div className="p-6">
        <p>Loading products...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Products</h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage the products you have listed.
          </p>
        </div>

        <Link
          href="/dashboard/seller/products/new"
          className="rounded bg-black px-4 py-2 text-white"
        >
          Add Product
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="mt-8 rounded-lg border p-8 text-center">
          <p className="text-gray-500">You haven't added any products yet.</p>

          <Link
            href="/dashboard/seller/products/new"
            className="mt-4 inline-block rounded bg-black px-4 py-2 text-white"
          >
            Add your first product
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {products.map((product) => {
            // Prefer the ProductImage marked as primary.
            // Fall back to product.imageUrl for older products.
            const primaryImage =
              product.images?.find((image: any) => image.isPrimary)?.url ||
              product.images?.[0]?.url ||
              product.imageUrl;

            const imageCount =
              product.images?.length || (product.imageUrl ? 1 : 0);

            return (
              <div
                key={product.id}
                className="flex items-center justify-between rounded-lg border p-4"
              >
                <div className="flex items-center gap-4">
                  {primaryImage ? (
                    <img
                      src={getImageUrl(primaryImage)}
                      alt={product.title}
                      className="h-20 w-20 rounded object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded bg-gray-100 text-xs text-gray-400">
                      No image
                    </div>
                  )}

                  <div>
                    <h2 className="font-semibold">{product.title}</h2>

                    <p className="text-sm text-gray-500">
                      {product.category?.name}
                    </p>

                    <p className="mt-1">
                      ₵{Number(product.price).toLocaleString()}
                    </p>

                    <p className="text-sm text-gray-500">
                      Stock: {product.stock}
                    </p>

                    {imageCount > 0 && (
                      <p className="mt-1 text-xs text-gray-400">
                        {imageCount} {imageCount === 1 ? "image" : "images"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link
                    href={`/dashboard/seller/products/${product.id}/edit`}
                    className="rounded border px-4 py-2"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => handleDelete(product.id)}
                    disabled={deletingId === product.id}
                    className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50"
                  >
                    {deletingId === product.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
