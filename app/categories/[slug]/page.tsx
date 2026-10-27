"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, SlidersHorizontal } from "lucide-react";
import Image from "next/image";

import ProductCard from "@/features/product/components/ProductCard";
import { getProductsByCategory } from "@/features/product/services/prod";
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
  status: "PENDING" | "APPROVED" | "REJECTED";
  sellerId: number;
  storeId?: number | null;
  categoryId: number;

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
};

type SortOption = "newest" | "oldest" | "price_asc" | "price_desc";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const formatCategoryName = (slug: string) => {
  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

export default function CategoryProductsPage({ params }: PageProps) {
  const [category, setCategory] = useState<Category | null>(null);

  const [products, setProducts] = useState<Product[]>([]);

  const [search, setSearch] = useState("");

  const [sort, setSort] = useState<SortOption>("newest");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [slug, setSlug] = useState("");

  useEffect(() => {
    const loadCategory = async () => {
      const resolvedParams = await params;

      setSlug(resolvedParams.slug);

      try {
        setLoading(true);
        setError("");

        const result = await getProductsByCategory(resolvedParams.slug);

        setCategory(result.category);
        setProducts(result.products || []);
      } catch (error: any) {
        console.error("Failed to load category products:", error);

        setError(
          error?.response?.data?.message || "Unable to load this category.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadCategory();
  }, [params]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      const query = search.toLowerCase().trim();

      result = result.filter((product) => {
        return (
          product.title.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)
        );
      });
    }

    switch (sort) {
      case "price_asc":
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;

      case "price_desc":
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;

      case "oldest":
        result.sort((a, b) => a.id - b.id);
        break;

      case "newest":
      default:
        result.sort((a, b) => b.id - a.id);
        break;
    }

    return result;
  }, [products, search, sort]);

  const categoryName = category?.name || formatCategoryName(slug);

  const categoryImage = category?.imageUrl
    ? getImageUrl(category.imageUrl)
    : "";

  // Loading state
  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-6 w-32 animate-pulse rounded bg-slate-200" />

          <div className="mt-6 h-56 animate-pulse rounded-3xl bg-slate-200" />

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="overflow-hidden rounded-2xl bg-white">
                <div className="aspect-square animate-pulse bg-slate-200" />

                <div className="space-y-3 p-4">
                  <div className="h-4 animate-pulse rounded bg-slate-200" />

                  <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-xl">
            !
          </div>

          <h1 className="mt-5 text-xl font-bold text-slate-900">
            Category not found
          </h1>

          <p className="mt-2 text-sm text-slate-500">{error}</p>

          <Link
            href="/categories"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <ArrowLeft size={16} />
            Back to categories
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-600"
          >
            <ArrowLeft size={16} />
            All categories
          </Link>
        </div>

        {/* Category Hero */}
        <section className="aspect-video  md:w-full md:h-96 relative overflow-hidden rounded-3xl">
          {categoryImage && (
            <Image
              src={categoryImage}
              alt={categoryName}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-30 translate-x-20 md:translate-x-30 lg:translate-x-40 "
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/80 to-slate-900/30" />

          <div className="relative px-6 py-12 sm:px-10 sm:py-16">
            <p className="max-[500px]:hidden text-sm font-medium uppercase tracking-wider text-emerald-400">
              Shop category
            </p>

            <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              {categoryName}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              Discover quality products from trusted sellers in the{" "}
              {categoryName.toLowerCase()} category.
            </p>

            <div className="mt-10 md:mt-15 lg:mt-20 max-[500px]:hidden inline-flex rounded-full bg-white/10 px-4 py-2 text-sm text-white backdrop-blur">
              {products.length} {products.length === 1 ? "product" : "products"}
            </div>
          </div>
        </section>

        {/* Toolbar */}
        <section className="mt-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative w-full lg:max-w-md">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={`Search ${categoryName.toLowerCase()}...`}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            {/* Sort */}
            <div className="flex items-center gap-3">
              <SlidersHorizontal size={18} className="text-slate-400" />

              <label
                htmlFor="sort"
                className="text-sm font-medium text-slate-600"
              >
                Sort by
              </label>

              <select
                id="sort"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="newest">Newest</option>

                <option value="oldest">Oldest</option>

                <option value="price_asc">Price: Low to High</option>

                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </section>

        {/* Products */}
        <section className="mt-8">
          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-2xl">
                🛍️
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-900">
                No products found
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {search
                  ? `We couldn't find anything matching "${search}". Try another search.`
                  : `There are currently no available products in ${categoryName}.`}
              </p>

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-5 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {categoryName}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Showing {filteredProducts.length}{" "}
                    {filteredProducts.length === 1 ? "product" : "products"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
