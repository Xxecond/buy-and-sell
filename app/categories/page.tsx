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
import type { ProductCategory } from "@/features/product/types";
import { getImageUrl } from "@/lib/imageUrl";
import HeaderStat from "@/components/cards/NavHeroCard";

interface Category extends ProductCategory {
  imageUrl?: string | null;
  imagePublicId?: string | null;
  productCount?: number;
  _count?: {
    products: number;
  };
}

export default function CategoriesPage() {
  const [search, setSearch] = useState("");

  const { data: categories = [], isLoading: loading, error } = useCategories();

  const normalizedCategories = categories as Category[];

  const mainCategories = useMemo(
    () => normalizedCategories.filter((category) => category.parentId == null),
    [normalizedCategories],
  );

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return mainCategories;

    return mainCategories.filter((category) => {
      const matchesMain = category.name.toLowerCase().includes(query);

      const matchesChild = (category.children ?? []).some((child) =>
        child.name.toLowerCase().includes(query),
      );

      return matchesMain || matchesChild;
    });
  }, [mainCategories, search]);

  const totalProducts = useMemo(
    () =>
      mainCategories.reduce(
        (total, category) =>
          total + (category.productCount ?? category._count?.products ?? 0),
        0,
      ),
    [mainCategories],
  );

  const getCategoryHref = (name: string) =>
    `/categories/${name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}`;

  const errorMessage =
    error instanceof Error
      ? error.message
      : "Unable to load categories. Please try again.";

  return (
    <div className="min-h-screen bg-slate-50">
      <HeaderStat
        eyebrow="Find your style"
        title="Explore Categories"
        description="Discover fashion that fits your style. Explore clothing, shoes, watches, and more, all organized to help you find exactly what you need."
        icon={Sparkles}
        stats={
          !loading && !error
            ? [
                {
                  label:
                    mainCategories.length === 1 ? "category" : "categories",
                  value: mainCategories.length,
                },
                {
                  label:
                    totalProducts === 1 ? "product listed" : "products listed",
                  value: totalProducts,
                  icon: ShoppingBag,
                },
              ]
            : []
        }
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-12 lg:py-10">
        {/* Search */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <Search size={18} className="text-emerald-700" />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Browse categories
                </h2>
                <p className="text-xs text-slate-500">
                  Find products by category
                </p>
              </div>
            </div>

            <div className="relative">
              <Search
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search categories..."
                aria-label="Search categories"
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            {!loading && !error && (
              <div className="border-t border-slate-100 pt-4">
                <p className="text-sm text-slate-500">
                  Showing{" "}
                  <span className="font-semibold text-slate-800">
                    {filteredCategories.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-800">
                    {mainCategories.length}
                  </span>{" "}
                  categories
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-[320px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={26} className="animate-spin text-emerald-700" />
              <p className="text-sm text-slate-500">Loading categories...</p>
            </div>
          </div>
        )}

        {/* Error */}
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

        {/* Empty */}
        {!loading && !error && filteredCategories.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
              <ShoppingBag size={24} className="text-emerald-600" />
            </div>

            <h2 className="mt-4 font-semibold text-slate-900">
              No categories found
            </h2>

            <p className="mt-1 text-sm text-slate-500">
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

        {/* Main Categories */}
        {!loading && !error && filteredCategories.length > 0 && (
          <section>
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                Discover more
              </p>

              <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                Browse all categories
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Choose a category to explore its collections and products.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {filteredCategories.map((category) => {
                const productCount =
                  category.productCount ?? category._count?.products ?? 0;

                const subcategoryCount = category.children?.length ?? 0;

                return (
                  <Link
                    key={category.id}
                    href={getCategoryHref(category.name)}
                    className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-100 hover:shadow-lg"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                      {category.imageUrl ? (
                        <Image
                          src={getImageUrl(category.imageUrl)}
                          alt={category.name}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-700">
                          <ShoppingBag size={36} />
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />

                      <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-2 p-4">
                        <h3 className="text-base font-bold text-white sm:text-lg">
                          {category.name}
                        </h3>

                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition group-hover:bg-emerald-600">
                          <ArrowRight size={16} />
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-slate-500">
                          {productCount}{" "}
                          {productCount === 1 ? "product" : "products"}
                        </p>

                        <span className="text-xs font-semibold text-emerald-700">
                          Explore
                        </span>
                      </div>

                      <p className="text-xs text-slate-400">
                        {subcategoryCount}{" "}
                        {subcategoryCount === 1
                          ? "subcategory"
                          : "subcategories"}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
