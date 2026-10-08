"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, ArrowRight, ShoppingBag } from "lucide-react";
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
  const [search, setSearch] = useState("");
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
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return categories;
    }
    return categories.filter((category) =>
      category.name.toLowerCase().includes(query),
    );
  }, [categories, search]);
  const totalProducts = useMemo(() => {
    return categories.reduce(
      (total, category) => total + (category._count?.products ?? 0),
      0,
    );
  }, [categories]);
  return (
    <div className="min-h-screen bg-gray-50">
      {/* ==========================================
          HERO
      ========================================== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800">
        {/* Decorative shapes */}
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-300/10 blur-3xl" />
        <div className="absolute right-[12%] top-12 hidden h-20 w-20 rounded-full border border-white/10 lg:block" />
        <div className="absolute bottom-8 left-[18%] hidden h-10 w-10 rounded-full border border-white/10 lg:block" />
        <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3.5 py-1.5 backdrop-blur-sm">
              <ShoppingBag size={14} className="text-emerald-300" />
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                Explore Shoply
              </span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Shop by Category
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-emerald-100/90 sm:text-lg">
              Browse our marketplace by category and quickly find the products
              you're looking for.
            </p>
            {!loading && !error && (
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-emerald-200">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-300" />
                  {categories.length}{" "}
                  {categories.length === 1 ? "category" : "categories"}
                </span>
                <span className="hidden h-1 w-1 rounded-full bg-emerald-400 sm:block" />
                <span>
                  {totalProducts} {totalProducts === 1 ? "product" : "products"}{" "}
                  available
                </span>
              </div>
            )}
          </div>
        </div>
      </section>
      {/* ==========================================
          CONTENT
      ========================================== */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-12 lg:py-10">
        {/* Search */}
        {!loading && !error && categories.length > 0 && (
          <div className="mb-8">
            <div className="relative max-w-xl">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search categories..."
                className="w-full rounded-2xl border border-gray-200 bg-white py-3.5 pl-11 pr-4 text-sm text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>
        )}
        {/* ==========================================
            LOADING
        ========================================== */}
        {loading && (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={26} className="animate-spin text-emerald-700" />
              <p className="text-sm text-gray-500">Loading categories...</p>
            </div>
          </div>
        )}
        {/* ==========================================
            ERROR
        ========================================== */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-10 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}
        {/* ==========================================
            EMPTY DATABASE
        ========================================== */}
        {!loading && !error && categories.length === 0 && (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
              <ShoppingBag size={25} className="text-emerald-600" />
            </div>
            <h2 className="mt-4 font-semibold text-gray-900">
              No categories available
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Categories will appear here when they are created.
            </p>
          </div>
        )}
        {/* ==========================================
            NO SEARCH RESULTS
        ========================================== */}
        {!loading &&
          !error &&
          categories.length > 0 &&
          filteredCategories.length === 0 && (
            <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
                <Search size={24} className="text-gray-400" />
              </div>
              <h2 className="mt-4 font-semibold text-gray-900">
                No categories found
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Try searching for a different category.
              </p>
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
              >
                Clear search
              </button>
            </div>
          )}
        {/* ==========================================
            CATEGORY GRID
        ========================================== */}
        {!loading && !error && filteredCategories.length > 0 && (
          <>
            <div className="mb-5 flex items-end justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  All Categories
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Find what you're looking for.
                </p>
              </div>
              {search && (
                <p className="text-sm text-gray-400">
                  {filteredCategories.length} result
                  {filteredCategories.length === 1 ? "" : "s"}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filteredCategories.map((category) => {
                const productCount = category._count?.products ?? 0;
                return (
                  <Link
                    key={category.id}
                    href={`/categories/${getCategorySlug(category.name)}`}
                    className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-100 hover:shadow-lg sm:p-5"
                  >
                    {/* Hover decoration */}
                    <div className="absolute -right-8 -top-8 h-20 w-20 rounded-full bg-emerald-50 opacity-0 transition duration-300 group-hover:opacity-100" />
                    {/* Icon */}
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-3xl transition duration-300 group-hover:scale-105 group-hover:bg-emerald-100">
                      {getCategoryEmoji(category.name)}
                    </div>
                    {/* Info */}
                    <div className="relative mt-5">
                      <h3 className="truncate text-sm font-bold text-gray-900 sm:text-base">
                        {category.name}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        {productCount} {productCount === 1 ? "item" : "items"}
                      </p>
                    </div>
                    {/* Arrow */}
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs font-medium text-emerald-700">
                        Explore
                      </span>
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-50 text-gray-400 transition group-hover:bg-emerald-700 group-hover:text-white">
                        <ArrowRight size={14} />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
