"use client";

import { useState, useMemo } from "react";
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
import Image from "next/image";
import { Button } from "@/components/ui";

import { Product, ProductFilters } from "@/features/product/types";

import { useWishlist } from "@/contexts/wishlist/wishlistContext";
import { useCart } from "@/contexts/cart/cartContext";
import { useAuth } from "@/contexts/auth/authContext";
import { getImageUrl } from "@/lib/imageUrl";
import { useProducts } from "@/features/product/hooks/useProducts";
import { useCategories } from "@/features/category/hooks/useCategories";
import PageHeaderCard from "@/components/cards/HeroCard";
import ProductRating from "@/features/review/components/ProductRating";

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
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("Featured");
  const [addedProduct, setAddedProduct] = useState<number | null>(null);

  const { addItem } = useCart();
  const { user } = useAuth();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const selectedSort = sortOptions.find((option) => option.label === sortBy);

  const filters: ProductFilters = {
    search: search.trim() || undefined,
    category: selectedCategory === "All" ? undefined : selectedCategory,
    minPrice: minPrice !== "" ? Number(minPrice) : undefined,
    maxPrice: maxPrice !== "" ? Number(maxPrice) : undefined,
    sort: selectedSort?.value,
  };

  const {
    data: products = [],
    isLoading: loading,
    error: productsError,
  } = useProducts(filters);

  const { data: categories = [], isLoading: categoriesLoading } =
    useCategories();

  const normalizedCategories = categories as Array<{
    id: number;
    name: string;
    parentId?: number | null;
    children?: Array<{ id: number; name: string; parentId?: number | null }>;
  }>;

  const visibleCategoryNames = useMemo(() => {
    const allNames = new Set<string>(["All"]);

    normalizedCategories.forEach((category) => {
      allNames.add(category.name);
      (category.children ?? []).forEach((child) => allNames.add(child.name));
    });

    return Array.from(allNames);
  }, [normalizedCategories]);

  const categoryOptions = useMemo(
    () =>
      visibleCategoryNames.map((name) => ({
        id:
          name === "All"
            ? 0
            : (normalizedCategories.find((category) => category.name === name)
                ?.id ?? 0),
        name,
      })),
    [normalizedCategories, visibleCategoryNames],
  );

  const categoryMatchers = useMemo(() => {
    const map = new Map<string, Set<string>>();

    normalizedCategories.forEach((category) => {
      const children = (category.children ?? []).map((child) => child.name);
      map.set(category.name, new Set([category.name, ...children]));
      children.forEach((childName) => map.set(childName, new Set([childName])));
    });

    return map;
  }, [normalizedCategories]);

  const activeCategoryFilter =
    selectedCategory === "All" ? undefined : selectedCategory;

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    if (!activeCategoryFilter) return products;

    return products.filter((product) => {
      const productCategoryName = product.category?.name ?? "";
      const relatedNames =
        categoryMatchers.get(activeCategoryFilter) ??
        new Set([activeCategoryFilter]);
      return relatedNames.has(productCategoryName);
    });
  }, [activeCategoryFilter, categoryMatchers, products]);

  const renderProducts =
    filteredProducts.length > 0 ? filteredProducts : products;

  const error = productsError
    ? "We couldn't load the products. Please try again."
    : "";

  const sellerId = products[0]?.sellerId;
  const loggedInUser = user?.id;
  const seller = sellerId === loggedInUser;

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
    } catch (error: any) {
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
        <PageHeaderCard
          eyebrow="Shop with confidence"
          title="Discover Products"
          description="Explore clothing, shoes, watches, fashion and more from sellers across the marketplace."
          icon={<Sparkles size={27} />}
          gradient="from-emerald-50 via-white to-teal-50"
          iconBackground="bg-emerald-100"
          iconColor="text-emerald-700"
          className="mb-7 rounded-3xl p-6 sm:mb-8 sm:p-8 lg:p-10"
        >
          {!loading && (
            <div className="shrink-0 rounded-2xl bg-white/80 px-5 py-3 shadow-sm backdrop-blur-sm">
              <p className="mt-0.5 text-xl font-black text-slate-900">
                {products.length}{" "}
                <span className="text-sm font-semibold text-slate-500">
                  {products.length === 1 ? "product" : "products"}
                </span>
              </p>
            </div>
          )}
        </PageHeaderCard>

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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-11 font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50"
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
                    categoryOptions.map((category) => {
                      const isSelected = selectedCategory === category.name;

                      return (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => setSelectedCategory(category.name)}
                          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${
                            isSelected
                              ? "bg-emerald-700 text-white shadow-sm"
                              : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                          }`}
                        >
                          {category.name}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Price + Sort */}
              <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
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
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-7 pr-3 font-medium text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-50 sm:w-28"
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
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-7 pr-3  font-medium text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-50 sm:w-28"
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
        ) : renderProducts.length === 0 ? (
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

            <Button
              type="button"
              variant="special"
              onClick={clearFilters}
              className="mt-6 max-w-s"
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                  Marketplace
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Showing{" "}
                  <span className="font-bold text-slate-800">
                    {renderProducts.length}
                  </span>{" "}
                  {renderProducts.length === 1 ? "product" : "products"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
              {renderProducts.map((product: Product) => {
                const isAdded = addedProduct === product.id;
                const isWishlistedItem = isWishlisted(product.id);

                return (
                  <article
                    key={product.id}
                    className="group overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-slate-100 lg:aspect-square">
                      <Link href={`/shop/product/${product.id}`}>
                        <Image
                          src={getImageUrl(product.imageUrl)}
                          alt={product.title}
                          fill
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      </Link>

                      {!seller && (
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:scale-105"
                          aria-label={
                            isWishlistedItem
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              isWishlistedItem
                                ? "fill-rose-500 text-rose-500"
                                : "text-slate-500"
                            }`}
                          />
                        </button>
                      )}

                      {!product.available || product.stock <= 0 ? (
                        <div className="absolute inset-x-0 bottom-0 bg-slate-900/70 px-3 py-2 text-center text-xs font-semibold uppercase tracking-wide text-white">
                          Out of stock
                        </div>
                      ) : null}
                    </div>

                    <div className="space-y-4 p-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">
                            {product.category?.name || "General"}
                          </span>

                          {product.available && product.stock > 0 && (
                            <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                              In stock
                            </span>
                          )}
                        </div>

                        <Link
                          href={`/shop/product/${product.id}`}
                          className="block"
                        >
                          <h3 className="line-clamp-2 text-base font-black text-slate-900">
                            {product.title}
                          </h3>
                        </Link>
                      </div>

                      <ProductRating
                        rating={Number(product.averageRating ?? 0)}
                        reviewCount={Number(product.reviewCount ?? 0)}
                      />

                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <p className="text-lg font-black text-slate-900">
                            ₵{Number(product.price).toLocaleString("en-GH")}
                          </p>
                        </div>

                        {!seller && loggedInUser && (
                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition ${
                              isAdded
                                ? "bg-emerald-700 text-white shadow-sm"
                                : "bg-slate-900 text-white hover:bg-slate-800"
                            }`}
                            disabled={!product.available || product.stock <= 0}
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            {isAdded ? "Added" : "Add"}
                          </button>
                        )}
                      </div>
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
