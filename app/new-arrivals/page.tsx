"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Star, Grid, List, Loader2 } from "lucide-react";

import api from "@/lib/api";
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

  rating?: number;
  reviews?: number;
}

const getProductImage = (product: Product) => {
  const primaryImage = product.images?.find((image) => image.isPrimary);

  return primaryImage?.url || product.images?.[0]?.url || product.imageUrl;
};

const formatPrice = (price: number | string) => {
  return Number(price).toLocaleString("en-GH");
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

        const productData = Array.isArray(data)
          ? data
          : Array.isArray(data.products)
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
        return (b.rating ?? 0) - (a.rating ?? 0);
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [products, selectedCategory, sortBy]);

  return (
    <div className="px-4 py-6 lg:px-20">
      {/* Header */}
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold text-gray-900 lg:text-4xl">
          New Arrivals
        </h1>

        <p className="text-gray-600">
          Discover the latest products just added to our marketplace.
        </p>
      </div>

      {/* Filters & Controls */}
      <div className="mb-6 rounded-2xl bg-white p-4 shadow-sm lg:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          {/* Categories */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                  selectedCategory === category
                    ? "bg-emerald-700 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            {/* Sort */}
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className="rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option>Newest First</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
              <option>Most Popular</option>
            </select>

            {/* View Mode */}
            <div className="flex rounded-xl bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`rounded-lg p-2 transition ${
                  viewMode === "grid"
                    ? "bg-white shadow-sm"
                    : "hover:bg-gray-200"
                }`}
                aria-label="Grid view"
              >
                <Grid size={16} className="text-gray-600" />
              </button>

              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`rounded-lg p-2 transition ${
                  viewMode === "list"
                    ? "bg-white shadow-sm"
                    : "hover:bg-gray-200"
                }`}
                aria-label="List view"
              >
                <List size={16} className="text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        {!loading && !error && (
          <div className="mt-4 border-t border-gray-100 pt-4">
            <p className="text-sm text-gray-600">
              Showing {filteredProducts.length} of {products.length} products
            </p>
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Loader2 size={20} className="animate-spin" />
            Loading new arrivals...
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-2xl bg-red-50 p-8 text-center">
          <p className="text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filteredProducts.length === 0 && (
        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
          <h2 className="font-semibold text-gray-800">No products found</h2>

          <p className="mt-1 text-sm text-gray-500">
            There are no products in this category yet.
          </p>
        </div>
      )}

      {/* Products */}
      {!loading && !error && filteredProducts.length > 0 && (
        <div
          className={`grid gap-6 ${
            viewMode === "grid"
              ? "grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              : "grid-cols-1"
          }`}
        >
          {filteredProducts.map((product) => {
            const productImage = getProductImage(product);

            return (
              <div
                key={product.id}
                className={`group overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-md ${
                  viewMode === "list" ? "flex gap-4 p-4" : ""
                }`}
              >
                {/* Product Image */}
                <Link
                  href={`/product/${product.id}`}
                  className={`relative block ${
                    viewMode === "list" ? "h-32 w-32 shrink-0" : "aspect-square"
                  }`}
                >
                  {productImage ? (
                    <Image
                      src={getImageUrl(productImage)}
                      alt={product.title}
                      fill
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gray-100 text-sm text-gray-400">
                      No image
                    </div>
                  )}

                  <span className="absolute left-2 top-2 rounded-full bg-emerald-700 px-2 py-1 text-xs font-medium text-white">
                    NEW
                  </span>

                  <button
                    type="button"
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                    }}
                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm transition hover:bg-white"
                    aria-label="Add to wishlist"
                  >
                    <Heart
                      size={16}
                      className="text-gray-600 transition hover:text-red-500"
                    />
                  </button>
                </Link>

                {/* Product Info */}
                <div className={`${viewMode === "list" ? "flex-1" : "p-4"}`}>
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

                  {/* Rating */}
                  <div className="mb-2 flex items-center gap-1">
                    <Star size={14} className="fill-current text-yellow-400" />

                    <span className="text-sm text-gray-600">
                      {product.rating ? product.rating.toFixed(1) : "New"}
                    </span>

                    {product.reviews !== undefined && (
                      <span className="text-xs text-gray-400">
                        ({product.reviews})
                      </span>
                    )}
                  </div>

                  {/* Price */}
                  <div className="mb-3">
                    <span className="font-bold text-gray-900">
                      GH₵
                      {formatPrice(product.price)}
                    </span>
                  </div>

                  {/* View Details */}
                  <Link
                    href={`/shop/product/${product.id}`}
                    className="block w-full rounded-xl bg-emerald-700 py-2 text-center text-sm font-medium text-white transition hover:bg-emerald-800"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Load More */}
      {!loading &&
        !error &&
        filteredProducts.length > 0 &&
        filteredProducts.length < products.length && (
          <div className="mt-12 text-center">
            <button
              type="button"
              className="rounded-xl border border-emerald-700 px-8 py-3 font-medium text-emerald-700 transition hover:bg-emerald-50"
            >
              Load More Products
            </button>
          </div>
        )}
    </div>
  );
}
