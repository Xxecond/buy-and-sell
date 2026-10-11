"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Heart,
  Star,
  Grid,
  List,
  Loader2,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import api from "@/lib/api";
import { getImageUrl } from "@/lib/imageUrl";
interface ProductImage {
  id: number;
  url: string;
  publicId?: string | null;
  isPrimary: boolean;
  sortOrder: number;
}
interface ProductCategory {
  id: number;
  name: string;
}
interface Product {
  id: number;
  title: string;
  description: string;
  price: number | string;
  imageUrl: string;
  available: boolean;
  stock: number;
  createdAt: string;
  category?: ProductCategory;
  images?: ProductImage[];
  rating?: number | string | { rating?: number | string };
  reviews?:
    | number
    | string
    | { count?: number; rating?: number | string }
    | Array<unknown>;
}
const getProductImage = (product: Product): string => {
  const primaryImage = product.images?.find((image) => image.isPrimary);
  return (
    primaryImage?.url || product.images?.[0]?.url || product.imageUrl || ""
  );
};
const formatPrice = (price: number | string): string => {
  return Number(price).toLocaleString("en-GH");
};
const getProductRating = (product: Product): number | null => {
  const rating = product.rating;
  if (typeof rating === "number" || typeof rating === "string") {
    const numericRating = Number(rating);
    return Number.isFinite(numericRating) && numericRating > 0
      ? numericRating
      : null;
  }
  if (rating && typeof rating === "object" && "rating" in rating) {
    const numericRating = Number(rating.rating);
    return Number.isFinite(numericRating) && numericRating > 0
      ? numericRating
      : null;
  }
  // Some APIs return rating information inside the reviews object.
  const reviews = product.reviews;
  if (
    reviews &&
    typeof reviews === "object" &&
    !Array.isArray(reviews) &&
    "rating" in reviews
  ) {
    const numericRating = Number(reviews.rating);
    return Number.isFinite(numericRating) && numericRating > 0
      ? numericRating
      : null;
  }
  return null;
};
const getReviewCount = (product: Product): number | null => {
  const reviews = product.reviews;
  if (typeof reviews === "number" || typeof reviews === "string") {
    const count = Number(reviews);
    return Number.isFinite(count) && count >= 0 ? count : null;
  }
  if (Array.isArray(reviews)) {
    return reviews.length;
  }
  if (reviews && typeof reviews === "object" && "count" in reviews) {
    const count = Number(reviews.count);
    return Number.isFinite(count) && count >= 0 ? count : null;
  }
  return null;
};
export default function NewArrivalsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("Newest First");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const fetchNewProducts = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get("/api/products", {
          params: {
            sort: "newest",
          },
        });
        const data = response.data;
        const productData: Product[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.products)
            ? data.products
            : [];
        setProducts(productData);
      } catch (error) {
        console.error("Failed to load new arrivals:", error);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchNewProducts();
  }, []);
  const categories = useMemo(() => {
    const uniqueCategories = new Set<string>();
    products.forEach((product) => {
      if (product.category?.name) {
        uniqueCategories.add(product.category.name);
      }
    });
    return ["All", ...Array.from(uniqueCategories)];
  }, [products]);
  const filteredProducts = useMemo(() => {
    const filtered = products.filter(
      (product) =>
        selectedCategory === "All" ||
        product.category?.name === selectedCategory,
    );
    return [...filtered].sort((a, b) => {
      if (sortBy === "Price: Low to High") {
        return Number(a.price) - Number(b.price);
      }
      if (sortBy === "Price: High to Low") {
        return Number(b.price) - Number(a.price);
      }
      if (sortBy === "Most Popular") {
        return (getProductRating(b) ?? 0) - (getProductRating(a) ?? 0);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [products, selectedCategory, sortBy]);
  return (
    <div className="min-h-screen bg-gray-50">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-300/10 blur-3xl" />
        <div className="absolute right-[15%] top-1/2 hidden h-24 w-24 rounded-full border border-white/10 lg:block" />
        <div className="absolute left-[10%] top-10 hidden h-12 w-12 rounded-full border border-white/10 lg:block" />
        <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3.5 py-1.5 backdrop-blur-sm">
              <Sparkles size={14} className="text-emerald-300" />
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                Freshly added
              </span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              New Arrivals
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-emerald-100/90 sm:text-lg">
              Discover the latest products just added to our marketplace. Find
              something new, fresh, and made for you.
            </p>
            {!loading && !error && (
              <div className="mt-7 flex items-center gap-2 text-sm text-emerald-200">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                {products.length}{" "}
                {products.length === 1 ? "product" : "products"} available
              </div>
            )}
          </div>
        </div>
      </section>
      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-12 lg:py-10">
        {/* FILTERS */}
        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
                  <SlidersHorizontal size={17} className="text-emerald-700" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Browse arrivals
                  </p>
                  <p className="hidden text-xs text-gray-500 sm:block">
                    Filter and sort products
                  </p>
                </div>
              </div>
              {/* VIEW MODE */}
              <div className="flex rounded-xl bg-gray-100 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`rounded-lg p-2 transition ${
                    viewMode === "grid"
                      ? "bg-white text-emerald-700 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                >
                  <Grid size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`rounded-lg p-2 transition ${
                    viewMode === "list"
                      ? "bg-white text-emerald-700 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                >
                  <List size={17} />
                </button>
              </div>
            </div>
            {/* CATEGORIES */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition ${
                    selectedCategory === category
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
            {/* SORT CONTROLS */}
            <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
              {!loading && !error ? (
                <p className="text-sm text-gray-500">
                  Showing{" "}
                  <span className="font-semibold text-gray-800">
                    {filteredProducts.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-gray-800">
                    {products.length}
                  </span>{" "}
                  products
                </p>
              ) : (
                <div />
              )}
              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort-products"
                  className="text-sm text-gray-500"
                >
                  Sort by
                </label>
                <select
                  id="sort-products"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  <option>Newest First</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Most Popular</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        {/* LOADING */}
        {loading && (
          <div className="flex min-h-[320px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={26} className="animate-spin text-emerald-700" />
              <p className="text-sm text-gray-500">Loading new arrivals...</p>
            </div>
          </div>
        )}
        {/* ERROR */}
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
        {/* EMPTY STATE */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
              <Sparkles size={24} className="text-emerald-600" />
            </div>
            <h2 className="mt-4 font-semibold text-gray-900">
              No products found
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              There are no products in this category yet.
            </p>
            {selectedCategory !== "All" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className="mt-5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
              >
                View all products
              </button>
            )}
          </div>
        )}
        {/* PRODUCTS */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div
            className={`grid gap-5 sm:gap-6 ${
              viewMode === "grid"
                ? "grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            }`}
          >
            {filteredProducts.map((product) => {
              const productImage = getProductImage(product);
              const rating = getProductRating(product);
              const reviewCount = getReviewCount(product);
              return (
                <div
                  key={product.id}
                  className={`group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
                    viewMode === "list" ? "flex gap-4 p-4" : ""
                  }`}
                >
                  {/* PRODUCT IMAGE */}
                  <Link
                    href={`/shop/product/${product.id}`}
                    className={`relative block overflow-hidden ${
                      viewMode === "list"
                        ? "h-32 w-32 shrink-0 rounded-xl"
                        : "aspect-square"
                    }`}
                  >
                    {productImage ? (
                      <Image
                        src={getImageUrl(productImage)}
                        alt={product.title}
                        fill
                        sizes={
                          viewMode === "list"
                            ? "128px"
                            : "(max-width: 768px) 50vw, 25vw"
                        }
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gray-100 text-sm text-gray-400">
                        No image
                      </div>
                    )}
                    {/* NEW BADGE */}
                    <span className="absolute left-3 top-3 rounded-full bg-emerald-700 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                      New
                    </span>
                    {/* WISHLIST */}
                    <button
                      type="button"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                      }}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-sm backdrop-blur-sm transition hover:bg-white hover:text-red-500"
                      aria-label="Add to wishlist"
                    >
                      <Heart size={17} />
                    </button>
                  </Link>
                  {/* PRODUCT INFO */}
                  <div
                    className={`${
                      viewMode === "list"
                        ? "flex flex-1 flex-col justify-center"
                        : "p-4"
                    }`}
                  >
                    <div className="mb-2">
                      <h3 className="line-clamp-2 text-sm font-semibold text-gray-900 lg:text-base">
                        {product.title}
                      </h3>
                      {product.category?.name && (
                        <p className="mt-1 text-xs text-gray-400">
                          {product.category.name}
                        </p>
                      )}
                    </div>
                    {/* RATING AND REVIEWS */}
                    <div className="mb-2 flex items-center gap-1">
                      <Star
                        size={14}
                        className="fill-current text-yellow-400"
                      />
                      <span className="text-sm text-gray-600">
                        {rating !== null ? rating.toFixed(1) : "New"}
                      </span>
                      {reviewCount !== null && (
                        <span className="text-xs text-gray-400">
                          ({reviewCount})
                        </span>
                      )}
                    </div>
                    {/* PRICE */}
                    <div className="mb-3">
                      <span className="text-base font-bold text-gray-900 lg:text-lg">
                        GH₵{formatPrice(product.price)}
                      </span>
                    </div>
                    {/* VIEW DETAILS */}
                    <Link
                      href={`/shop/product/${product.id}`}
                      className="block w-full rounded-xl bg-emerald-700 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-emerald-800"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {/* LOAD MORE */}
        {!loading &&
          !error &&
          filteredProducts.length > 0 &&
          filteredProducts.length < products.length && (
            <div className="mt-12 text-center">
              <button
                type="button"
                className="rounded-xl border border-emerald-700 bg-white px-8 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
              >
                Load More Products
              </button>
            </div>
          )}
      </main>
    </div>
  );
}
