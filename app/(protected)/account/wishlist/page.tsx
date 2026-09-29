"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart, ChevronDown, Package } from "lucide-react";

import { getAllProducts } from "@/features/product/services/prod";
import { useCart } from "@/contexts/cart/cartContext";

type Product = {
  id: number;
  title: string;
  description: string;
  price: number | string;
  available: boolean;
  stock: number;
  imageUrl: string;
  category?: {
    id: number;
    name: string;
  };
  createdAt?: string;
};

const sortOptions = [
  "Featured",
  "Price: Low to High",
  "Price: High to Low",
  "Newest",
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("Featured");
  const [liked, setLiked] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedProduct, setAddedProduct] = useState<number | null>(null);

  const { addItem } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllProducts();

        setProducts(data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
        setError("We couldn't load the products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Get categories from the actual products
  const categories = useMemo(() => {
    const categoryNames = products
      .map((product) => product.category?.name)
      .filter(Boolean) as string[];

    return ["All", ...Array.from(new Set(categoryNames))];
  }, [products]);

  // Filter + sort products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "All") {
      result = result.filter(
        (product) => product.category?.name === selectedCategory,
      );
    }

    switch (sortBy) {
      case "Price: Low to High":
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;

      case "Price: High to Low":
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;

      case "Newest":
        result.sort((a, b) => {
          return (
            new Date(b.createdAt || "").getTime() -
            new Date(a.createdAt || "").getTime()
          );
        });
        break;

      case "Featured":
      default:
        result.sort((a, b) => b.id - a.id);
        break;
    }

    return result;
  }, [products, selectedCategory, sortBy]);

  const toggleLike = (id: number) => {
    setLiked((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const handleAddToCart = async (product: Product) => {
    if (!product.available || product.stock <= 0) return;

    try {
      await addItem(product.id, 1);

      setAddedProduct(product.id);

      setTimeout(() => {
        setAddedProduct(null);
      }, 1500);
    } catch (error) {
      console.error("Failed to add product to cart:", error);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <div className="h-8 w-40 animate-pulse rounded-lg bg-gray-200" />
            <div className="mt-3 h-4 w-64 animate-pulse rounded bg-gray-200" />
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                <div className="h-48 animate-pulse bg-gray-200 lg:h-60" />

                <div className="space-y-3 p-4">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
                  <div className="h-5 w-1/2 animate-pulse rounded bg-gray-200" />
                  <div className="h-10 animate-pulse rounded-xl bg-gray-200" />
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
      <main className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <Package className="mx-auto mb-4 text-gray-400" size={40} />

          <h2 className="text-lg font-semibold text-gray-800">
            Something went wrong
          </h2>

          <p className="mt-2 text-sm text-gray-500">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-6 lg:px-20 lg:py-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-sm font-medium text-emerald-700">
              Shop with confidence
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-gray-900 lg:text-3xl">
              All Products
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Discover clothing, shoes, watches and more.
            </p>
          </div>

          <div className="text-sm text-gray-500">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "product" : "products"}
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Categories */}
            <div className="flex min-w-0 gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                    selectedCategory === category
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Sort */}
            <div className="relative shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-gray-700 outline-none transition focus:border-emerald-600 lg:w-52"
              >
                {sortOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>
        </div>

        {/* Empty state */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
            <Package size={42} className="mx-auto mb-4 text-gray-300" />

            <h2 className="text-lg font-semibold text-gray-800">
              No products found
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Try selecting another category.
            </p>

            <button
              onClick={() => setSelectedCategory("All")}
              className="mt-5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-800"
            >
              View all products
            </button>
          </div>
        ) : (
          /* Products */
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {filteredProducts.map((product) => {
              const isLiked = liked.includes(product.id);
              const isAdded = addedProduct === product.id;
              const isOutOfStock = !product.available || product.stock <= 0;

              return (
                <div
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden bg-gray-100 sm:h-56 lg:h-64">
                    <Link
                      href={`/product/${product.id}`}
                      className="block h-full w-full"
                    >
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-gray-400">
                          <Package size={40} />
                        </div>
                      )}
                    </Link>

                    {/* Category */}
                    {product.category?.name && (
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-gray-700 shadow-sm">
                        {product.category.name}
                      </span>
                    )}

                    {/* Wishlist */}
                    <button
                      onClick={() => toggleLike(product.id)}
                      aria-label={
                        isLiked ? "Remove from wishlist" : "Add to wishlist"
                      }
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm transition hover:scale-105"
                    >
                      <Heart
                        size={17}
                        className={
                          isLiked
                            ? "fill-red-500 text-red-500"
                            : "text-gray-600"
                        }
                      />
                    </button>

                    {/* Stock badge */}
                    {isOutOfStock && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                        <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-gray-800">
                          Out of stock
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-3.5 lg:p-4">
                    <Link href={`/product/${product.id}`}>
                      <h2 className="line-clamp-2 min-h-[40px] text-sm font-semibold leading-5 text-gray-800 transition hover:text-emerald-700 lg:text-base">
                        {product.title}
                      </h2>
                    </Link>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="text-lg font-bold text-gray-900">
                        ₵
                        {Number(product.price).toLocaleString("en-GH", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>

                      {!isOutOfStock && (
                        <span className="text-[11px] text-gray-400">
                          {product.stock} left
                        </span>
                      )}
                    </div>

                    {/* Add to cart */}
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={isOutOfStock}
                      className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                        isOutOfStock
                          ? "cursor-not-allowed bg-gray-100 text-gray-400"
                          : isAdded
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-emerald-700 text-white hover:bg-emerald-800"
                      }`}
                    >
                      <ShoppingCart size={16} />

                      {isAdded
                        ? "Added to Cart"
                        : isOutOfStock
                          ? "Out of Stock"
                          : "Add to Cart"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
