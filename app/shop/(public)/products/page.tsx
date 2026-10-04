"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  ShoppingCart,
  ChevronDown,
  Package,
  Search,
  X,
} from "lucide-react";

import {
  getAllProducts,
} from "@/features/product/services/prod";
import {
  ProductFilters,
} from "@/features/product/type";

import { useWishlist } from "@/contexts/wishlist/wishlistContext";
import { useCart } from "@/contexts/cart/cartContext";

type Product = {
  id: number;
  title: string;
  description: string;
  price: number | string;
  available: boolean;
  stock: number;
  imageUrl: string;
  category?: {
    id: number;
    name: string;
  };
  createdAt?: string;
};

const categories = ["All", "Clothing", "Shoes", "Watches", "Fashion"];

const sortOptions = [
  {
    label: "Featured",
    value: undefined,
  },
  {
    label: "Price: Low to High",
    value: "price_asc",
  },
  {
    label: "Price: High to Low",
    value: "price_desc",
  },
  {
    label: "Newest",
    value: "newest",
  },
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [sortBy, setSortBy] = useState("Featured");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [addedProduct, setAddedProduct] = useState<number | null>(null);

  const { addItem } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  /*
   * Fetch products whenever the filters change.
   *
   * Search is debounced so we don't send a request
   * to the backend for every single keystroke.
   */
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const selectedSort = sortOptions.find(
          (option) => option.label === sortBy,
        );

        const filters: ProductFilters = {
          search: search.trim() || undefined,

          category: selectedCategory === "All" ? undefined : selectedCategory,

          minPrice: minPrice !== "" ? Number(minPrice) : undefined,

          maxPrice: maxPrice !== "" ? Number(maxPrice) : undefined,

          sort: selectedSort?.value as
            | "price_asc"
            | "price_desc"
            | "newest"
            | "oldest"
            | undefined,
        };

        const data = await getAllProducts(filters);

        setProducts(data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
        setError("We couldn't load the products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(fetchProducts, 400);

    return () => clearTimeout(timeout);
  }, [search, selectedCategory, minPrice, maxPrice, sortBy]);

  const handleAddToCart = async (product: Product) => {
    if (!product.available || product.stock <= 0) return;

    try {
      await addItem(product.id, 1);

      setAddedProduct(product.id);

      setTimeout(() => {
        setAddedProduct(null);
      }, 1500);
    } catch (error) {
      console.error("Failed to add product to cart:", error);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("Featured");
  };

  const hasFilters =
    search !== "" ||
    selectedCategory !== "All" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    sortBy !== "Featured";

  if (error) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <Package className="mx-auto mb-4 text-gray-400" size={40} />

          <h2 className="text-lg font-semibold text-gray-800">
            Something went wrong
          </h2>

          <p className="mt-2 text-sm text-gray-500">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-6 lg:px-20 lg:py-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-sm font-medium text-emerald-700">
              Shop with confidence
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-gray-900 lg:text-3xl">
              All Products
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Discover clothing, shoes, watches and more.
            </p>
          </div>

          {!loading && (
            <div className="text-sm text-gray-500">
              {products.length} {products.length === 1 ? "product" : "products"}
            </div>
          )}
        </div>

        {/* Search + Filters */}
        <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          {/* Search */}
          <div className="relative mb-4">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-10 text-sm text-gray-800 outline-none transition focus:border-emerald-600 focus:bg-white"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-4">
            {/* Categories */}
            <div className="flex min-w-0 gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                    selectedCategory === category
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Price + Sort */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              {/* Price */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600">
                  Price:
                </span>

                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min"
                  className="w-24 rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-600"
                />

                <span className="text-gray-400">—</span>

                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max"
                  className="w-24 rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-600"
                />
              </div>

              {/* Sort */}
              <div className="relative shrink-0">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-gray-700 outline-none transition focus:border-emerald-600 lg:w-56"
                >
                  {sortOptions.map((option) => (
                    <option key={option.label} value={option.label}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>

            {/* Clear filters */}
            {hasFilters && (
              <div>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                <div className="h-48 animate-pulse bg-gray-200 sm:h-56 lg:h-64" />

                <div className="space-y-3 p-4">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />

                  <div className="h-5 w-1/2 animate-pulse rounded bg-gray-200" />

                  <div className="h-10 animate-pulse rounded-xl bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          /* Empty state */
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
            <Package size={42} className="mx-auto mb-4 text-gray-300" />

            <h2 className="text-lg font-semibold text-gray-800">
              No products found
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-800"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          /* Products */
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {products.map((product) => {
              const isAdded = addedProduct === product.id;

              const isOutOfStock = !product.available || product.stock <= 0;

              return (
                <div
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden bg-gray-100 sm:h-56 lg:h-64">
                    <Link
                      href={`/product/${product.id}`}
                      className="block h-full w-full"
                    >
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-gray-400">
                          <Package size={40} />
                        </div>
                      )}
                    </Link>

                    {/* Category */}
                    {product.category?.name && (
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-gray-700 shadow-sm">
                        {product.category.name}
                      </span>
                    )}

                    {/* Wishlist */}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={
                        isWishlisted(product.id)
                          ? "Remove from wishlist"
                          : "Add to wishlist"
                      }
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm transition hover:scale-105"
                    >
                      <Heart
                        size={17}
                        className={
                          isWishlisted(product.id)
                            ? "fill-red-500 text-red-500"
                            : "text-gray-600"
                        }
                      />
                    </button>

                    {/* Stock badge */}
                    {isOutOfStock && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                        <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-gray-800">
                          Out of stock
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-3.5 lg:p-4">
                    <Link href={`/product/${product.id}`}>
                      <h2 className="line-clamp-2 min-h-[40px] text-sm font-semibold leading-5 text-gray-800 transition hover:text-emerald-700 lg:text-base">
                        {product.title}
                      </h2>
                    </Link>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="text-lg font-bold text-gray-900">
                        ₵
                        {Number(product.price).toLocaleString("en-GH", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>

                      {!isOutOfStock && (
                        <span className="text-[11px] text-gray-400">
                          {product.stock} left
                        </span>
                      )}
                    </div>

                    {/* Add to cart */}
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={isOutOfStock}
                      className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                        isOutOfStock
                          ? "cursor-not-allowed bg-gray-100 text-gray-400"
                          : isAdded
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-emerald-700 text-white hover:bg-emerald-800"
                      }`}
                    >
                      <ShoppingCart size={16} />

                      {isAdded
                        ? "Added to Cart"
                        : isOutOfStock
                          ? "Out of Stock"
                          : "Add to Cart"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
