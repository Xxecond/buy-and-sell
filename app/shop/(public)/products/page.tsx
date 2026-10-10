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
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

import { getAllProducts } from "@/features/product/services/prod";
import { ProductFilters } from "@/features/product/type";

import { useWishlist } from "@/contexts/wishlist/wishlistContext";
import { useCart } from "@/contexts/cart/cartContext";

import api from "@/lib/api";
import { getImageUrl } from "@/lib/imageUrl";

type Category = {
  id: number;
  name: string;
  imageUrl?: string | null;
  imagePublicId?: string | null;
};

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

  images?: {
    id: number;
    url: string;
    publicId?: string | null;
    sortOrder: number;
    isPrimary: boolean;
  }[];

  createdAt?: string;
};

type SortValue = "price_asc" | "price_desc" | "newest" | undefined;

const sortOptions: {
  label: string;
  value: SortValue;
}[] = [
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

  const [categories, setCategories] = useState<Category[]>([]);

  const [search, setSearch] = useState("");

  const [selectedCategory, setSelectedCategory] = useState("All");

  const [minPrice, setMinPrice] = useState("");

  const [maxPrice, setMaxPrice] = useState("");

  const [sortBy, setSortBy] = useState("Featured");

  const [loading, setLoading] = useState(true);

  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [error, setError] = useState("");

  const [addedProduct, setAddedProduct] = useState<number | null>(null);

  const { addItem } = useCart();

  const { toggleWishlist, isWishlisted } = useWishlist();

  /*
   * Load categories from the database
   */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);

        const response = await api.get("/api/categories");

        setCategories(response.data || []);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  /*
   * Load products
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

          sort: selectedSort?.value,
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

  /*
   * Add product to cart
   */
  const handleAddToCart = async (product: Product) => {
    if (!product.available || product.stock <= 0) {
      return;
    }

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

  /*
   * Clear filters
   */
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

  /*
   * Category buttons
   */
  const categoryOptions = [
    {
      id: 0,
      name: "All",
    },
    ...categories,
  ];

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-5 py-12">
          <div className="w-full rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
              <Package className="h-8 w-8 text-red-500" />
            </div>

            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-red-500">
              Marketplace error
            </p>

            <h2 className="mt-2 text-xl font-black text-slate-900">
              Something went wrong
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
            >
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        {/* Header */}
        <section className="mb-7 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:mb-8 sm:p-8 lg:p-10">
          <div className="relative">
            <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-100/60 blur-3xl" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold text-emerald-700 shadow-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  Shop with confidence
                </div>

                <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                  Discover Products
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  Explore clothing, shoes, watches, fashion and more from
                  sellers across the marketplace.
                </p>
              </div>

              {!loading && (
                <div className="shrink-0 rounded-2xl bg-white/80 px-5 py-3 shadow-sm backdrop-blur-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Available
                  </p>

                  <p className="mt-0.5 text-xl font-black text-slate-900">
                    {products.length}{" "}
                    <span className="text-sm font-semibold text-slate-500">
                      {products.length === 1 ? "product" : "products"}
                    </span>
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="mb-8 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
                <SlidersHorizontal className="h-4 w-4 text-emerald-700" />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Find what you&apos;re looking for
                </h2>

                <p className="text-xs text-slate-400">
                  Search, filter, or sort products.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {/* Search */}
            <div className="relative mb-5">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-11 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="space-y-5">
              {/* Categories */}
              <div>
                <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Category
                </p>

                <div className="flex min-w-0 gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {categoriesLoading ? (
                    <>
                      <div className="h-9 w-20 animate-pulse rounded-full bg-slate-100" />
                      <div className="h-9 w-24 animate-pulse rounded-full bg-slate-100" />
                      <div className="h-9 w-20 animate-pulse rounded-full bg-slate-100" />
                      <div className="h-9 w-24 animate-pulse rounded-full bg-slate-100" />
                    </>
                  ) : (
                    categoryOptions.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => setSelectedCategory(category.name)}
                        className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${
                          selectedCategory === category.name
                            ? "bg-emerald-700 text-white shadow-sm"
                            : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                        }`}
                      >
                        {category.name}
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Price + Sort */}
              <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
                {/* Price */}
                <div>
                  <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Price range
                  </p>

                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                        ₵
                      </span>

                      <input
                        type="number"
                        min="0"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        placeholder="Min"
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-7 pr-3 text-sm font-medium text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-50 sm:w-28"
                      />
                    </div>

                    <span className="text-sm text-slate-300">—</span>

                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                        ₵
                      </span>

                      <input
                        type="number"
                        min="0"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        placeholder="Max"
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-7 pr-3 text-sm font-medium text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-50 sm:w-28"
                      />
                    </div>
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Sort by
                  </p>

                  <div className="relative">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-4 pr-10 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-50 lg:w-60"
                    >
                      {sortOptions.map((option) => (
                        <option key={option.label} value={option.label}>
                          {option.label}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>
              </div>

              {/* Active filters */}
              {hasFilters && (
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-400">
                    Filters are currently active.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="shrink-0 text-sm font-bold text-emerald-700 transition hover:text-emerald-800"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Loading */}
        {loading ? (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <div className="h-44 animate-pulse bg-slate-100 sm:h-56 lg:h-64" />

                <div className="space-y-3 p-3.5 sm:p-4">
                  <div className="h-3.5 w-3/4 animate-pulse rounded bg-slate-100" />

                  <div className="h-5 w-1/2 animate-pulse rounded bg-slate-100" />

                  <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          /* Empty state */
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center shadow-sm sm:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-50">
              <Package className="h-9 w-9 text-slate-300" />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
              No matches
            </p>

            <h2 className="mt-2 text-xl font-black text-slate-900">
              No products found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              We couldn&apos;t find products matching your current search or
              filters. Try adjusting them to discover more products.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          /* Products */
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                  Marketplace
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Showing{" "}
                  <span className="font-bold text-slate-800">
                    {products.length}
                  </span>{" "}
                  {products.length === 1 ? "product" : "products"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
              {products.map((product) => {
                /*
                 * Prefer the primary image from
                 * product.images.
                 *
                 * Fall back to imageUrl.
                 */
                const productImage =
                  product.images?.find((image) => image.isPrimary)?.url ||
                  product.imageUrl;

                /*
                 * Convert relative local paths
                 * into the backend URL.
                 *
                 * Cloudinary URLs are returned
                 * unchanged.
                 */
                const imageUrl = getImageUrl(productImage);

                const isAdded = addedProduct === product.id;

                const isOutOfStock = !product.available || product.stock <= 0;

                const wishlisted = isWishlisted(product.id);

                return (
                  <article
                    key={product.id}
                    className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-100 hover:shadow-lg"
                  >
                    {/* Image */}
                    <div className="relative h-44 overflow-hidden bg-slate-100 sm:h-56 lg:h-64">
                      <Link
                        href={`/shop/products/${product.id}`}
                        className="block h-full w-full"
                      >
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={product.title}
                            className={`h-full w-full object-cover transition duration-500 ${
                              isOutOfStock
                                ? "opacity-70 grayscale-[20%]"
                                : "group-hover:scale-105"
                            }`}
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <Package size={40} className="text-slate-300" />
                          </div>
                        )}
                      </Link>

                      {/* Category */}
                      {product.category?.name && (
                        <span className="absolute left-2.5 top-2.5 max-w-[70%] truncate rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-slate-700 shadow-sm backdrop-blur-sm sm:left-3 sm:top-3 sm:text-[11px]">
                          {product.category.name}
                        </span>
                      )}

                      {/* Wishlist */}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={
                          wishlisted
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                        }
                        className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur-sm transition duration-200 hover:scale-105 hover:bg-white sm:right-3 sm:top-3"
                      >
                        <Heart
                          size={17}
                          className={
                            wishlisted
                              ? "fill-red-500 text-red-500"
                              : "text-slate-600"
                          }
                        />
                      </button>

                      {/* Out of stock */}
                      {isOutOfStock && (
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/30">
                          <span className="rounded-full bg-white px-3.5 py-2 text-[11px] font-bold text-slate-800 shadow-sm sm:px-4 sm:text-xs">
                            Out of stock
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-3.5 sm:p-4">
                      <Link href={`/shop/product/${product.id}`}>
                        <h2 className="line-clamp-2 min-h-[40px] text-sm font-bold leading-5 text-slate-800 transition group-hover:text-emerald-700 sm:text-base">
                          {product.title}
                        </h2>
                      </Link>

                      <div className="mt-2 flex items-end justify-between gap-2">
                        <p className="text-base font-black text-slate-900 sm:text-lg">
                          ₵
                          {Number(product.price).toLocaleString("en-GH", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>

                        {!isOutOfStock && (
                          <span
                            className={`shrink-0 text-[10px] font-semibold sm:text-[11px] ${
                              product.stock <= 5
                                ? "text-amber-600"
                                : "text-slate-400"
                            }`}
                          >
                            {product.stock <= 5
                              ? `Only ${product.stock} left`
                              : `${product.stock} left`}
                          </span>
                        )}
                      </div>

                      {/* Add to cart */}
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        disabled={isOutOfStock}
                        className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-xs font-bold transition sm:gap-2 sm:text-sm ${
                          isOutOfStock
                            ? "cursor-not-allowed bg-slate-100 text-slate-400"
                            : isAdded
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-emerald-700 text-white shadow-sm hover:bg-emerald-800 hover:shadow-md"
                        }`}
                      >
                        <ShoppingCart size={15} />

                        <span>
                          {isAdded
                            ? "Added to Cart"
                            : isOutOfStock
                              ? "Out of Stock"
                              : "Add to Cart"}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
