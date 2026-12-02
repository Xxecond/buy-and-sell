"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search, ShoppingBag } from "lucide-react";

import { useCategories } from "@/features/category/hooks/useCategories";
import type { CategoryNode } from "@/features/category/types";

import Modal from "@/components/ui/Modal";
import HeaderStat from "@/components/cards/NavHeroCard";
import { getImageUrl } from "@/lib/imageUrl";

export default function CategoriesPage() {
  const [search, setSearch] = useState("");

  const {
    data: categories = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useCategories();

  const mainCategories = useMemo(
    () => categories.filter((category) => category.parentId == null),
    [categories],
  );

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return mainCategories;

    return mainCategories.filter(
      (category) =>
        category.name.toLowerCase().includes(query) ||
        category.children?.some((child) =>
          child.name.toLowerCase().includes(query),
        ),
    );
  }, [mainCategories, search]);

  const totalProducts = useMemo(
    () =>
      mainCategories.reduce(
        (total, category) =>
          total +
          (category._count?.products ?? category._count?.productCount ?? 0),
        0,
      ),
    [mainCategories],
  );

  const getCategoryHref = (category: CategoryNode) =>
    `/categories/${
      category.slug ||
      category.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    }`;

  const errorMessage =
    error instanceof Error
      ? error.message
      : "Unable to load categories. Please try again.";

  return (
    <main className="min-h-screen bg-slate-50">
      <HeaderStat
        eyebrow="Shop by category"
        title="Explore Categories"
        description="Find clothing, shoes, accessories and more."
        icon={ShoppingBag}
        stats={
          !isLoading && !isError
            ? [
                {
                  label: "Categories",
                  value: mainCategories.length,
                },
                {
                  label: "Products",
                  value: totalProducts,
                  icon: ShoppingBag,
                },
              ]
            : []
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Search */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search categories..."
              aria-label="Search categories"
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600"
            />
          </div>

          {!isLoading && !isError && (
            <p className="text-xs text-slate-500">
              {filteredCategories.length}{" "}
              {filteredCategories.length === 1 ? "category" : "categories"}
            </p>
          )}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-xl bg-white"
              >
                <div className="aspect-[4/3] bg-slate-200" />
                <div className="p-3">
                  <div className="h-4 w-2/3 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error Modal */}
        {isError && (
          <Modal
            message={errorMessage}
            onConfirm={() => refetch()}
            singleButton={true}
            open={true}
            action={true}
          />
        )}

        {/* Empty */}
        {!isLoading && !isError && filteredCategories.length === 0 && (
          <div className="py-16 text-center">
            <ShoppingBag size={36} className="mx-auto text-slate-300" />

            <h2 className="mt-3 font-semibold text-slate-800">
              No categories found
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {search.trim()
                ? "Try another search."
                : "No categories are available yet."}
            </p>

            {search.trim() && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-3 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {/* Categories */}
        {!isLoading && !isError && filteredCategories.length > 0 && (
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {filteredCategories.map((category) => {
              const productCount =
                category._count?.products ?? category._count?.productCount ?? 0;

              return (
                <Link
                  key={category.id}
                  href={getCategoryHref(category)}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-emerald-300 hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                    {category.imageUrl ? (
                      <Image
                        src={getImageUrl(category.imageUrl)}
                        alt={category.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-300">
                        <ShoppingBag size={32} />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3">
                      <h2 className="text-sm font-semibold text-white sm:text-base">
                        {category.name}
                      </h2>

                      <ArrowRight
                        size={17}
                        className="shrink-0 text-white transition-transform group-hover:translate-x-1"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                    <span className="text-xs text-slate-500">
                      {productCount}{" "}
                      {productCount === 1 ? "product" : "products"}
                    </span>

                    {category.children?.length ? (
                      <span className="text-xs text-slate-400">
                        {category.children.length} subcategories
                      </span>
                    ) : null}
                  </div>
                </Link>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
