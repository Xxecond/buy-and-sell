"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Search, ShoppingBag } from "lucide-react";

import ProductCard from "@/features/product/components/ProductCard";
import { useProductsByCategory } from "@/features/category/hooks/useProductByCategory";
import { getImageUrl } from "@/lib/imageUrl";
import Modal from "@/components/ui/Modal";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Category = {
  id: number;
  name: string;
  slug?: string | null;
  parentId?: number | null;
  imageUrl?: string | null;
  parent?: {
    id: number;
    name: string;
    slug?: string | null;
  } | null;
  children?: {
    id: number;
    name: string;
    slug?: string | null;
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

type CategoryProductsResponse = {
  category: Category;
  products: Product[];
};

const getCategorySlug = (category: { name: string; slug?: string | null }) =>
  category.slug ||
  category.name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const formatCategoryName = (slug: string) =>
  slug.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function CategoryProductsPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");

  const { data, isLoading, isError, error, refetch } =
    useProductsByCategory(slug);

  const result = data as CategoryProductsResponse | undefined;

  const category = result?.category;
  const products = result?.products ?? [];

  const filteredProducts = useMemo(() => {
    let result = [...products];

    const query = search.trim().toLowerCase();

    if (query) {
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
  const subcategories = isMainCategory ? (category?.children ?? []) : [];

  const categoryImage = category?.imageUrl
    ? getImageUrl(category.imageUrl)
    : null;

  const productCount =
    category?.productCount ?? category?._count?.products ?? products.length;

  const errorMessage =
    error instanceof Error
      ? error.message
      : "Unable to load this category. Please try again.";

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 h-4 w-28 animate-pulse rounded bg-slate-200" />

          <div className="h-48 animate-pulse rounded-xl bg-slate-200" />

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="overflow-hidden rounded-xl bg-white">
                <div className="aspect-square animate-pulse bg-slate-200" />
                <div className="space-y-3 p-3">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Link
          href="/categories"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={16} />
          Categories
        </Link>

        {isError ? (
          <Modal
            message={errorMessage}
            onConfirm={() => refetch()}
            singleButton={true}
            open={true}
            action={true}
          />
        ) : (
          <>
            {/* Category header */}
            <section className="relative overflow-hidden rounded-xl bg-slate-900">
              {categoryImage && (
                <Image
                  src={categoryImage}
                  alt={categoryName}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 1200px"
                  className="object-cover opacity-30"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 to-slate-900/30" />

              <div className="relative px-6 py-10 sm:px-10 sm:py-14">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  {isMainCategory ? "Explore collection" : "Shop category"}
                </p>

                <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
                  {categoryName}
                </h1>

                <p className="mt-3 inline-flex items-center gap-2 text-sm text-slate-300">
                  <ShoppingBag size={16} />
                  {productCount} {productCount === 1 ? "product" : "products"}
                </p>
              </div>
            </section>

            {/* Subcategories */}
            {subcategories.length > 0 && (
              <section className="mt-8">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">
                  Subcategories
                </h2>

                <div className="flex flex-wrap gap-2">
                  {subcategories.map((subcategory) => (
                    <Link
                      key={subcategory.id}
                      href={`/categories/${getCategorySlug(subcategory)}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
                    >
                      {subcategory.name}
                      <ArrowRight size={14} />
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Products toolbar */}
            <section className="mt-8">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-lg font-semibold text-slate-900">
                  Products
                  <span className="ml-2 text-sm font-normal text-slate-400">
                    ({filteredProducts.length})
                  </span>
                </h2>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative sm:w-72">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <Input
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search products..."
                      aria-label="Search products"
                      className="pl-9"
                    />
                  </div>

                  <Select
                    value={sort}
                    onValueChange={(value) => setSort(value as SortOption)}
                  >
                    <SelectTrigger
                      aria-label="Sort products"
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500"
                    >
                      <SelectValue placeholder="Sort products" />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="newest">Newest</SelectItem>
                      <SelectItem value="oldest">Oldest</SelectItem>
                      <SelectItem value="price_asc">
                        Price: Low to High
                      </SelectItem>
                      <SelectItem value="price_desc">
                        Price: High to Low
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag size={32} className="mx-auto text-slate-300" />

                  <h3 className="mt-3 font-semibold text-slate-800">
                    No products found
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {search.trim()
                      ? "Try a different search."
                      : `No products are currently available in ${categoryName}.`}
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
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
