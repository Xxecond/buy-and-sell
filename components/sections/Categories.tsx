"use client";

import { ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { getImageUrl } from "@/lib/imageUrl";
import { useMainCategories } from "@/features/category/hooks/useCategories";
import { optimizeCloudinaryImage } from "@/lib/cloudinary";

type Category = {
  id: number;
  name: string;
  parentId?: number | null;
  imageUrl?: string | null;
};

const getCategorySlug = (name: string) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function Categories() {
  const {
    data: MainCategories = [],
    isLoading: loading,
    error,
  } = useMainCategories();

  const mainCategories = (MainCategories as Category[])
    .filter((category) => category.parentId == null)
    .slice(0, 4);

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
          <p className="mt-1 text-sm text-slate-500">
            Find exactly what you’re looking for.
          </p>
        </div>

        <Link
          href="/categories"
          className="flex shrink-0 items-center gap-1 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="w-[calc((100%-16px)/2)] shrink-0 animate-pulse sm:w-[calc((100%-48px)/4)]"
            >
              <div className="aspect-[4/3] rounded-2xl bg-slate-100" />
              <div className="mx-auto mt-3 h-3 w-24 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 py-12 text-center">
          <p className="text-sm font-medium text-red-600">
            Failed to load categories. Please try again later.
          </p>
        </div>
      ) : mainCategories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No categories available yet.
          </p>
        </div>
      ) : (
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {mainCategories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${getCategorySlug(category.name)}`}
              className="group w-[calc((100%-16px)/2)] shrink-0 snap-start sm:w-[calc((100%-48px)/4)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100">
                {category.imageUrl ? (
                  <Image
                    src={optimizeCloudinaryImage(
                      getImageUrl(category.imageUrl),
                      800,
                    )}
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-700">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-70 transition group-hover:opacity-100" />
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-800 transition group-hover:text-emerald-700">
                  {category.name}
                </h3>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-700" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
