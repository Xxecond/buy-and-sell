"use client";

import { useEffect, useState } from "react";

import {
  getPendingProducts,
  updateProductStatus,
} from "@/features/product/services/adminProd";

import { getImageUrl } from "@/lib/imageUrl";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    try {
      setLoading(true);

      const data = await getPendingProducts();

      setProducts(data);
    } catch (error) {
      console.error("Failed to load pending products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleDecision = async (
    productId: number,
    status: "APPROVED" | "REJECTED",
  ) => {
    try {
      await updateProductStatus(productId, status);

      await loadProducts();
    } catch (error) {
      console.error("Failed to update product status:", error);
    }
  };

  if (loading) {
    return (
      <main className="p-6">
        <p>Loading products...</p>
      </main>
    );
  }

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Product Approvals</h1>

      {products.length === 0 ? (
        <p className="mt-6 text-gray-500">No pending products.</p>
      ) : (
        <div className="mt-6 grid gap-5">
          {products.map((product) => (
            <div key={product.id} className="rounded-xl border p-5">
              <div className="flex gap-5">
                <img
                  src={getImageUrl(product.imageUrl)}
                  alt={product.title}
                  className="h-24 w-24 rounded-lg object-cover"
                />

                <div className="flex-1">
                  <h2 className="font-semibold">{product.title}</h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {product.description}
                  </p>

                  <p className="mt-2">GH₵ {Number(product.price).toFixed(2)}</p>

                  <p className="text-sm text-gray-500">
                    Stock: {product.stock}
                  </p>

                  <p className="text-sm text-gray-500">
                    Seller: {product.seller?.name}
                  </p>

                  <p className="text-sm text-gray-500">
                    Status: {product.status}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => handleDecision(product.id, "APPROVED")}
                  className="rounded-lg bg-black px-4 py-2 text-white"
                >
                  Approve
                </button>

                <button
                  onClick={() => handleDecision(product.id, "REJECTED")}
                  className="rounded-lg border px-4 py-2"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
