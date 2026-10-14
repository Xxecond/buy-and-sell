"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Sparkles,
  Loader2,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

import { useCategories } from "@/features/category/hooks/useCategories";
import type { ProductCategory } from "@/features/product/type";
import { getImageUrl } from "@/lib/imageUrl";

interface Category extends ProductCategory {
  imageUrl?: string | null;
  imagePublicId?: string | null;
  _count?: {
    products: number;
  };
}

export default function CategoriesPage() {
  const [search, setSearch] = useState("");
  const { data: categories = [], isLoading: loading, error } = useCategories();

  const normalizedCategories = categories as Category[];

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return normalizedCategories;
    }
    return normalizedCategories.filter((category) =>
      category.name.toLowerCase().includes(query),
    );
  }, [normalizedCategories, search]);

  const totalProducts = useMemo(
    () =>
      normalizedCategories.reduce(
        (total, category) => total + (category._count?.products ?? 0),
        0,
      ),
    [normalizedCategories],
  );

  const getCategoryHref = (name: string) => {
    return `/categories/${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}`;
  };

  const errorMessage =
    error instanceof Error
      ? error.message
      : "Unable to load categories. Please try again.";

  return (
    <div className="min-h-screen bg-gray-50">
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
                Find your style
              </span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Explore Categories
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-emerald-100/90 sm:text-lg">
              Discover fashion that fits your style. Explore clothing, shoes,
              watches, and more, all organized to help you find exactly what you
              need.
            </p>

            {!loading && !error && (
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-emerald-200">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-300" />
                  {normalizedCategories.length}{" "}
                  {normalizedCategories.length === 1 ? "category" : "categories"}
                </div>
                <div className="flex items-center gap-2">
                  <ShoppingBag size={15} className="text-emerald-300" />
                  {totalProducts} {totalProducts === 1 ? "product" : "products"} listed
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-12 lg:py-10">
        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <Search size={18} className="text-emerald-700" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-gray-900">
                  Browse categories
                </h2>
                <p className="text-xs text-gray-500">
                  Find products by category
                </p>
              </div>
            </div>

            <div className="relative">
              <Search
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search categories..."
                aria-label="Search categories"
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            {!loading && !error && (
              <div className="border-t border-gray-100 pt-4">
                <p className="text-sm text-gray-500">
                  Showing{" "}
                  <span className="font-semibold text-gray-800">
                    {filteredCategories.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-gray-800">
                    {normalizedCategories.length}
                  </span>{" "}
                  categories
                </p>
              </div>
            )}
          </div>
        </div>

        {loading && (
          <div className="flex min-h-[320px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={26} className="animate-spin text-emerald-700" />
              <p className="text-sm text-gray-500">Loading categories...</p>
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-10 text-center">
            <p className="text-sm text-red-600">{errorMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && filteredCategories.length === 0 && (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
              <ShoppingBag size={24} className="text-emerald-600" />
            </div>
            <h2 className="mt-4 font-semibold text-gray-900">
              No categories found
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {search.trim()
                ? `No categories match "${search.trim()}". Try another search.`
                : "There are no categories available at the moment."}
            </p>
            {search.trim() && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
              >
                View all categories
              </button>
            )}
          </div>
        )}

        {!loading && !error && filteredCategories.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCategories.map((category) => (
              <Link
                key={category.id}
                href={getCategoryHref(category.name)}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative h-52 overflow-hidden bg-gray-100">
                  {category.imageUrl ? (
                    <Image
                      src={getImageUrl(category.imageUrl)}
                      alt={category.name}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-700">
                      <ShoppingBag size={42} />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />

                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.16em] text-emerald-100/80">
                          Category
                        </p>
                        <h3 className="mt-1 text-xl font-bold text-white">
                          {category.name}
                        </h3>
                      </div>
                      <div className="rounded-full bg-white/15 p-2 backdrop-blur-sm">
                        <ArrowRight size={18} className="text-white" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {category._count?.products ?? 0} product
                      {category._count?.products === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                    Explore
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
