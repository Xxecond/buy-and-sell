"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import api from "@/lib/api";

interface Category {
  id: number;
  name: string;
  _count?: {
    products: number;
  };
}

const categoryEmojis: Record<string, string> = {
  Furniture: "🛋️",
  Speakers: "🔊",
  Fridges: "🧊",
  "Washing Machines": "🫧",
  Cars: "🚗",
  Phones: "📱",
  Laptops: "💻",
  Fashion: "👕",
  Clothing: "👕",
  Shoes: "👟",
  Watches: "⌚",
};

const getCategoryEmoji = (name: string) => {
  return categoryEmojis[name] || "🛍️";
};

const getCategorySlug = (name: string) => {
  return name.toLowerCase().trim().replace(/\s+/g, "-");
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/api/categories");

        setCategories(response.data);
      } catch (error) {
        console.error("Failed to load categories:", error);

        setError("Unable to load categories. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="px-4 py-6">
      <h1 className="mb-5 text-xl font-bold text-gray-800">All Categories</h1>

      {loading && (
        <div className="flex min-h-[250px] items-center justify-center">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Loader2 size={20} className="animate-spin" />
            Loading categories...
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl bg-red-50 px-4 py-6 text-center">
          <p className="text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white"
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && categories.length === 0 && (
        <div className="rounded-2xl bg-white px-4 py-10 text-center shadow-sm">
          <p className="font-medium text-gray-700">No categories available</p>

          <p className="mt-1 text-sm text-gray-400">
            Categories will appear here when they are created.
          </p>
        </div>
      )}

      {!loading && !error && categories.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          {categories.map((category) => {
            const productCount = category._count?.products ?? 0;

            return (
              <Link
                key={category.id}
                href={`/categories/${getCategorySlug(category.name)}`}
                className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-3xl">
                  {getCategoryEmoji(category.name)}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {category.name}
                  </p>

                  <p className="text-xs text-gray-400">
                    {productCount} {productCount === 1 ? "item" : "items"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
