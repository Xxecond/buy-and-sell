"use client";

import { useMemo, useState } from "react";
import { Search, ShoppingBag, SlidersHorizontal } from "lucide-react";

import HeaderStat from "@/components/cards/NavHeroCard";
import Modal from "@/components/ui/Modal";

import ProductCard from "@/features/product/components/ProductCard";
import { useProducts } from "@/features/product/hooks/useProducts";
import type { Product } from "@/features/product/types";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type SortOption = "newest" | "price_asc" | "price_desc" | "popular";

const getProductRating = (product: Product): number => {
  const rating = product.rating;

  if (typeof rating === "number" || typeof rating === "string") {
    const value = Number(rating);
    return Number.isFinite(value) ? value : 0;
  }

  if (rating && typeof rating === "object" && "rating" in rating) {
    const value = Number(rating.rating);
    return Number.isFinite(value) ? value : 0;
  }

  return 0;
};

export default function NewArrivalsPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [search, setSearch] = useState("");

  const {
    data: products = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useProducts({
    sort: "newest",
  });

  const categories = useMemo(() => {
    const uniqueCategories = new Set<string>();

    products.forEach((product) => {
      if (product.category?.name) {
        uniqueCategories.add(product.category.name);
      }
    });

    return ["All", ...Array.from(uniqueCategories).sort()];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category?.name === selectedCategory;

      const matchesSearch =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "price_asc":
          return Number(a.price) - Number(b.price);

        case "price_desc":
          return Number(b.price) - Number(a.price);

        case "popular":
          return getProductRating(b) - getProductRating(a);

        default:
          return (
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime()
          );
      }
    });
  }, [products, selectedCategory, search, sortBy]);

  const errorMessage =
    error instanceof Error
      ? error.message
      : "Unable to load new arrivals. Please try again.";

  return (
    <main className="min-h-screen bg-slate-50">
      <HeaderStat
        eyebrow="Freshly added"
        title="New Arrivals"
        description="Discover the latest products on Shoply."
        icon={ShoppingBag}
        stats={
          !isLoading && !isError
            ? [
                {
                  label: "Products",
                  value: products.length,
                },
              ]
            : []
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {!isError && (
          <>
            {/* Filters */}
            <section className="mb-6 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-sm">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <Input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search products..."
                    aria-label="Search products"
                    className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={16} className="text-slate-400" />

                  <Select
                    value={sortBy}
                    onValueChange={(value) => setSortBy(value as SortOption)}
                  >
                    <SelectTrigger
                      aria-label="Sort products"
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500"
                    >
                      <SelectValue placeholder="Sort products" />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="newest">Newest First</SelectItem>
                      <SelectItem value="price_asc">
                        Price: Low to High
                      </SelectItem>
                      <SelectItem value="price_desc">
                        Price: High to Low
                      </SelectItem>
                      <SelectItem value="popular">Most Popular</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {!isLoading && categories.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                        selectedCategory === category
                          ? "bg-emerald-700 text-white"
                          : "bg-white text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              )}
            </section>

            {!isLoading && (
              <p className="mb-4 text-sm text-slate-500">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "product" : "products"}
              </p>
            )}
          </>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-xl bg-white"
              >
                <div className="aspect-square bg-slate-200" />
                <div className="space-y-2 p-3">
                  <div className="h-4 w-3/4 rounded bg-slate-200" />
                  <div className="h-4 w-1/2 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {isError && (
          <Modal
            message={errorMessage}
            open={true}
            onConfirm={() => refetch()}
            singleButton={true}
            action={true}
          />
        )}

        {/* Empty state */}
        {!isLoading && !isError && filteredProducts.length === 0 && (
          <div className="py-16 text-center">
            <ShoppingBag size={34} className="mx-auto text-slate-300" />

            <h2 className="mt-3 font-semibold text-slate-800">
              No products found
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {search.trim()
                ? "Try another search."
                : "No products are available in this category yet."}
            </p>

            {(search.trim() || selectedCategory !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                }}
                className="mt-3 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Products */}
        {!isLoading && !isError && filteredProducts.length > 0 && (
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
