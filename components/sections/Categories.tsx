"use client";
import { ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { getImageUrl } from "@/lib/imageUrl";
import { useCategories } from "@/features/category/hooks/useCategories";
type Category = {
  id: number;
  name: string;
  imageUrl?: string | null;
};
export default function Categories() {
  const { data: categories = [], isLoading: loading, error } = useCategories();
  return (
    <section className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Browse
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Shop by category
          </h2>
        </div>
        <Link
          href="/categories"
          className="flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 py-12 text-center">
          <p className="text-sm font-medium text-red-600">
            Failed to load categories. Please try again later.
          </p>
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-emerald-300 py-12 text-center">
          <p className="mt-3 text-sm font-semibold text-blacl">
            No categories available yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
          {categories.slice(0, 8).map((category: Category) => (
            <Link
              key={category.id}
              href={`/categories/${category.name
                .toLowerCase()
                .replace(/[^a-z0-9]/g, "-")}`}
              className="group overflow-hidden rounded-2xl border border-slate-100 bg-white text-center shadow-sm transition hover:-translate-y-1 hover:border-emerald-100 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-emerald-300">
                {category.imageUrl ? (
                  <Image
                    src={getImageUrl(category.imageUrl)}
                    alt={category.name}
                    fill
                    sizes="(min-width: 1280px) 250px, (min-width: 768px) 200px, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-700">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                )}
              </div>
              <div className="px-3 py-3">
                <p className="line-clamp-2 text-xs font-semibold text-slate-700">
                  {category.name}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
