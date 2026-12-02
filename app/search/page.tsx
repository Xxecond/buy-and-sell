"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Star,
  Loader2,
  X,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";

import { useProducts } from "@/features/product/hooks/useProducts";
import type { Product } from "@/features/product/types";
import { getImageUrl } from "@/lib/imageUrl";
import { Button } from "@/components/ui/button";
import { addRecentSearch, readSearchHistory } from "@/lib/searchHistory";
import { Input } from "@/components/ui/input";

const getProductImage = (product: Product) => {
  const primaryImage = product.images?.find((image) => image.isPrimary);

  return primaryImage?.url || product.images?.[0]?.url || product.imageUrl;
};

const formatPrice = (price: number | string) => {
  return Number(price).toLocaleString("en-GH");
};

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setRecentSearches(readSearchHistory());
  }, []);

  const {
    data: products = [] as Product[],
    isLoading: loading,
    error,
  } = useProducts({ search: query.trim() || undefined });

  const results = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    if (searchTerm.length < 2) {
      return [] as Product[];
    }

    return products.filter((product: Product) => {
      const title = product.title?.toLowerCase() || "";
      const description = product.description?.toLowerCase() || "";
      const category = product.category?.name?.toLowerCase() || "";

      return (
        title.includes(searchTerm) ||
        description.includes(searchTerm) ||
        category.includes(searchTerm)
      );
    });
  }, [products, query]);

  const hasQuery = query.trim().length > 0;

  const handleSearchSubmit = (nextQuery: string) => {
    const trimmed = nextQuery.trim();

    if (!trimmed) {
      setQuery("");
      router.push("/search");
      return;
    }

    const updatedHistory = addRecentSearch(trimmed);
    setRecentSearches(updatedHistory);
    setQuery(trimmed);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const errorMessage =
    error instanceof Error
      ? error.message
      : "Unable to load products. Please try again.";

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section className="mb-7 sm:mb-9">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50">
              <Search className="h-5 w-5 text-emerald-700" />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Marketplace
              </p>

              <h1 className="mt-0.5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Search Products
              </h1>
            </div>
          </div>

          <p className="max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Find clothing, shoes, watches, and other products by name,
            description, or category.
          </p>
        </section>

        <section className="mb-7 sm:mb-9">
          <div className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm transition focus-within:border-emerald-300 focus-within:ring-4 focus-within:ring-emerald-50 sm:px-5 sm:py-4">
            <Search className="h-5 w-5 shrink-0 text-slate-400 transition group-focus-within:text-emerald-600" />

            <Input
              autoFocus
              type="search"
              placeholder="Search products, categories..."
              value={query}
              onChange={(event) => {
                const nextValue = event.target.value;
                setQuery(nextValue);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleSearchSubmit(query);
                }
              }}
              className="min-w-0 flex-1 bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400 sm:text-base"
            />

            {hasQuery && (
              <button
                type="button"
                onClick={() => handleSearchSubmit("")}
                aria-label="Clear search"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {!hasQuery && !loading && (
            <div className="mt-4 flex flex-wrap gap-2">
              {recentSearches.length > 0 ? (
                recentSearches.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleSearchSubmit(item)}
                    className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200"
                  >
                    {item}
                  </button>
                ))
              ) : (
                <p className="text-xs text-slate-400">
                  Try searching for products such as "shirt", "watch", or
                  "shoes".
                </p>
              )}
            </div>
          )}
        </section>

        {!hasQuery && !loading && (
          <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm sm:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50">
              <ShoppingBag className="h-8 w-8 text-emerald-700" />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Find what you need
            </p>

            <h2 className="mt-2 text-xl font-black text-slate-900 sm:text-2xl">
              Search the marketplace
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Enter a product name, description, or category above to discover
              products available on the marketplace.
            </p>
          </section>
        )}

        {loading && (
          <section className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 shrink-0 rounded-xl bg-slate-100" />

                  <div className="flex-1 space-y-3">
                    <div className="h-4 w-2/3 rounded bg-slate-100" />
                    <div className="h-3 w-1/3 rounded bg-slate-100" />
                    <div className="h-4 w-24 rounded bg-slate-100" />
                  </div>

                  <div className="hidden h-6 w-20 rounded-full bg-slate-100 sm:block" />
                </div>
              </div>
            ))}

            <div className="flex items-center justify-center gap-2 pt-3 text-xs font-medium text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading marketplace...
            </div>
          </section>
        )}

        {!loading && error && (
          <section className="rounded-3xl border border-red-100 bg-white px-6 py-12 text-center shadow-sm sm:py-16">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
              <X className="h-7 w-7 text-red-500" />
            </div>

            <h2 className="mt-5 text-lg font-bold text-slate-900">
              Something went wrong
            </h2>

            <p className="mt-2 text-sm text-slate-500">{errorMessage}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
            >
              Try Again
            </button>
          </section>
        )}

        {!loading && !error && query.trim().length === 1 && (
          <section className="rounded-3xl border border-slate-100 bg-white px-6 py-12 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50">
              <Search className="h-6 w-6 text-slate-400" />
            </div>

            <h2 className="mt-4 font-bold text-slate-900">Keep typing</h2>

            <p className="mt-1 text-sm text-slate-500">
              Type at least 2 characters to search the marketplace.
            </p>
          </section>
        )}

        {!loading &&
          !error &&
          query.trim().length > 1 &&
          results.length === 0 && (
            <section className="rounded-3xl border border-slate-100 bg-white px-6 py-14 text-center shadow-sm sm:py-16">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50">
                <ShoppingBag className="h-7 w-7 text-slate-300" />
              </div>

              <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                No matches
              </p>

              <h2 className="mt-1 text-xl font-black text-slate-900">
                No results found
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                We couldn&apos;t find any products matching{" "}
                <span className="font-semibold text-slate-700">
                  &quot;{query}&quot;
                </span>
                .
              </p>

              <p className="mt-3 text-xs text-slate-400">
                Try a different product name, description, or category.
              </p>

              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-6 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
              >
                Clear Search
              </button>
            </section>
          )}

        {!loading && !error && results.length > 0 && (
          <section>
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                  Search results
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Found{" "}
                  <span className="font-bold text-slate-800">
                    {results.length}
                  </span>{" "}
                  {results.length === 1 ? "result" : "results"} for{" "}
                  <span className="font-semibold text-slate-800">
                    &quot;{query}&quot;
                  </span>
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {results.map((product: Product) => {
                const productImage = getProductImage(product);
                const isAvailable = product.available && product.stock > 0;

                const ratingValue = (() => {
                  const rating = product.rating;

                  if (
                    typeof rating === "number" ||
                    typeof rating === "string"
                  ) {
                    const numericRating = Number(rating);

                    return Number.isFinite(numericRating)
                      ? numericRating
                      : null;
                  }

                  if (
                    rating &&
                    typeof rating === "object" &&
                    "rating" in rating
                  ) {
                    const numericRating = Number(rating.rating);

                    return Number.isFinite(numericRating)
                      ? numericRating
                      : null;
                  }

                  return null;
                })();

                const reviewCount = (() => {
                  const reviews = product.reviews;

                  if (
                    typeof reviews === "number" ||
                    typeof reviews === "string"
                  ) {
                    const numericCount = Number(reviews);

                    return Number.isFinite(numericCount) ? numericCount : null;
                  }

                  if (Array.isArray(reviews)) {
                    return reviews.length;
                  }

                  if (
                    reviews &&
                    typeof reviews === "object" &&
                    "count" in reviews
                  ) {
                    const numericCount = Number(reviews.count);

                    return Number.isFinite(numericCount) ? numericCount : null;
                  }

                  return null;
                })();

                return (
                  <Link
                    key={product.id}
                    href={`/shop/product/${product.id}`}
                    className="group block overflow-hidden rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-md sm:p-4"
                  >
                    <div className="flex items-center gap-3.5 sm:gap-5">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-24 sm:w-24">
                        {productImage ? (
                          <Image
                            src={getImageUrl(productImage)}
                            alt={product.title}
                            fill
                            sizes="(max-width: 640px) 80px, 96px"
                            className="object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <ShoppingBag className="h-7 w-7 text-slate-300" />
                          </div>
                        )}

                        {isAvailable && (
                          <div className="absolute left-1.5 top-1.5">
                            <span className="block h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h2 className="truncate text-sm font-bold text-slate-800 transition group-hover:text-emerald-700 sm:text-base">
                              {product.title}
                            </h2>

                            {product.category?.name && (
                              <p className="mt-1 truncate text-xs font-medium text-slate-400">
                                {product.category.name}
                              </p>
                            )}
                          </div>
                        </div>

                        <p className="mt-2 text-base font-black text-slate-900 sm:text-lg">
                          GH₵{formatPrice(product.price)}
                        </p>

                        <div className="mt-1.5 flex items-center gap-1.5">
                          <Star
                            size={13}
                            className="fill-current text-amber-400"
                          />

                          <span className="text-xs font-semibold text-slate-600">
                            {ratingValue !== null
                              ? ratingValue.toFixed(1)
                              : "New"}
                          </span>

                          {reviewCount !== null && (
                            <span className="text-xs text-slate-400">
                              ({reviewCount})
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-[11px] font-bold ${
                            isAvailable
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"
                              : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
                          }`}
                        >
                          {isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-col items-start gap-3 justify-between border-t border-slate-100 pt-3">
                      <Button variant="special" className="font-bold">
                        View product
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
