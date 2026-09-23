"use client";

import { useEffect, useState } from "react";
import { getMyProducts } from "@/features/product/services/prod";
import { Products } from "@/features/product/types";
  
export default function SellerProductsPage() {
  const [products, setProducts] = useState<Products[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

    fetchProducts();
  }, []);

  if (loading) {
    return <p className="p-6">Loading products...</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">My Products</h1>

      {products.length === 0 ? (
        <p className="mt-4 text-gray-500">
          You haven't added any products yet.
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="border rounded-lg p-4"
            >
              <h2 className="font-semibold">
                {product.title}
              </h2>

              <p>₵{Number(product.price).toLocaleString()}</p>

              <p className="text-sm text-gray-500">
                Stock: {product.stock}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}