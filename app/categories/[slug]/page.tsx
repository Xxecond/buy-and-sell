"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  SlidersHorizontal,
  ShoppingBag,
} from "lucide-react";
import Image from "next/image";

import ProductCard from "@/features/product/components/ProductCard";
import { getProductsByCategory } from "@/features/product/services/prod";
import { getImageUrl } from "@/lib/imageUrl";

type Category = {
  id: number;
  name: string;
  parentId?: number | null;
  imageUrl?: string | null;
  imagePublicId?: string | null;
  parent?: {
    id: number;
    name: string;
  } | null;
  children?: {
    id: number;
    name: string;
    imageUrl?: string | null;
    _count?: {
      products: number;
    };
    productCount?: number;
  }[];
  productCount?: number;
  _count?: {
    products: number;
  };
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

const getCategorySlug = (name: string) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const formatCategoryName = (slug: string) =>
  slug.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function CategoryProductsPage({ params }: PageProps) {
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [slug, setSlug] = useState("");

  useEffect(() => {
    let active = true;

    const loadCategory = async () => {
      try {
        const resolvedParams = await params;

        if (!active) return;

        setSlug(resolvedParams.slug);
        setLoading(true);
        setError("");

        const result = await getProductsByCategory(resolvedParams.slug);

        if (!active) return;

        setCategory(result.category);
        setProducts(result.products || []);
      } catch (error: any) {
        if (!active) return;

        console.error("Failed to load category products:", error);

        setError(
          error?.response?.data?.message || "Unable to load this category.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCategory();

    return () => {
      active = false;
    };
  }, [params]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      const query = search.toLowerCase().trim();

      result = result.filter(
        (product) =>
          product.title.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query),
      );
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
      default:
        result.sort((a, b) => b.id - a.id);
    }

    return result;
  }, [products, search, sort]);

  const categoryName = category?.name || formatCategoryName(slug);
  const isMainCategory = category?.parentId == null;
  const subcategories = isMainCategory ? category?.children || [] : [];

  const categoryImage = category?.imageUrl
    ? getImageUrl(category.imageUrl)
    : "";

  const productCount =
    category?.productCount ?? category?._count?.products ?? products.length;

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
          <div className="mt-6 h-64 animate-pulse rounded-3xl bg-slate-200" />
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

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-xl text-red-600">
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
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm">
          <Link
            href="/categories"
            className="font-medium text-slate-500 transition hover:text-emerald-600"
          >
            Categories
          </Link>

          {category?.parent && (
            <>
              <span className="text-slate-300">/</span>
              <Link
                href={`/categories/${getCategorySlug(category.parent.name)}`}
                className="font-medium text-slate-500 transition hover:text-emerald-600"
              >
                {category.parent.name}
              </Link>
            </>
          )}

          <span className="text-slate-300">/</span>
          <span className="font-semibold text-slate-800">{categoryName}</span>
        </nav>

        {/* Category Hero */}
        <section className="relative min-h-[260px] overflow-hidden rounded-3xl bg-slate-950 sm:min-h-[320px]">
          {categoryImage && (
            <Image
              src={categoryImage}
              alt={categoryName}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1200px"
              className="object-cover opacity-35"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/80 to-slate-900/20" />

          <div className="relative flex min-h-[260px] flex-col justify-center px-6 py-12 sm:min-h-[320px] sm:px-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
              {isMainCategory ? "Explore collection" : "Shop category"}
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {categoryName}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              {isMainCategory
                ? `Explore our ${categoryName.toLowerCase()} collection and discover products from trusted sellers.`
                : `Discover quality ${categoryName.toLowerCase()} products from trusted sellers.`}
            </p>

            <div className="mt-7 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur">
              <ShoppingBag size={15} />
              {productCount} {productCount === 1 ? "product" : "products"}
            </div>
          </div>
        </section>

        {/* Subcategories: main categories only */}
        {subcategories.length > 0 && (
          <section className="mt-10">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Browse collection
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                Shop by subcategory
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {subcategories.map((subcategory) => (
                <Link
                  key={subcategory.id}
                  href={`/categories/${getCategorySlug(subcategory.name)}`}
                  className="group flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md sm:p-4"
                >
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-50 text-emerald-700">
                    {subcategory.imageUrl ? (
                      <Image
                        src={getImageUrl(subcategory.imageUrl)}
                        alt={subcategory.name}
                        fill
                        sizes="56px"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <ShoppingBag size={22} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-slate-800 transition group-hover:text-emerald-700">
                      {subcategory.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {subcategory.productCount ??
                        subcategory._count?.products ??
                        0}{" "}
                      products
                    </p>
                  </div>

                  <ArrowRight
                    size={16}
                    className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-600"
                  />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Toolbar */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">
              {isMainCategory ? "All products" : `${categoryName} products`}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Discover products available in this collection.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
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
        <section className="mt-7">
          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-slate-100 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <ShoppingBag size={26} />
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
                <p className="text-sm text-slate-500">
                  Showing{" "}
                  <span className="font-semibold text-slate-800">
                    {filteredProducts.length}
                  </span>{" "}
                  {filteredProducts.length === 1 ? "product" : "products"}
                </p>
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
