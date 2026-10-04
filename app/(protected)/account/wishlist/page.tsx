"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import {
  getWishlist,
  removeFromWishlist,
} from "@/features/wishlist/services/wish";
import {getImageUrl} from "@/lib/imageUrl"

export default function WishlistPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = async () => {
    try {
      const data = await getWishlist();

      setItems(data);
    } catch (error) {
      console.error("Failed to load wishlist:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleRemove = async (productId: number) => {
    try {
      await removeFromWishlist(productId);

      await loadWishlist();
    } catch (error) {
      console.error("Failed to remove wishlist item:", error);
    }
  };

  if (loading) {
    return (
      <main className="p-6">
        <p>Loading wishlist...</p>
      </main>
    );
  }

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Wishlist</h1>

      {items.length === 0 ? (
        <p className="mt-6 text-gray-500">Your wishlist is empty.</p>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border p-4">
              <Image
                src={getImageUrl(item.product.imageUrl)}
                alt={item.product.title}
                width={400}
                height={400}
                className="aspect-square rounded-lg object-cover"
              />

              <h2 className="mt-3 font-medium">{item.product.title}</h2>

              <p className="mt-1">
                GH₵ {Number(item.product.price).toFixed(2)}
              </p>

              <button
                onClick={() => handleRemove(item.product.id)}
                className="mt-4 w-full rounded-lg border px-4 py-2"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
