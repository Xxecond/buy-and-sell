"use client";

import { useAuth } from "@/contexts/auth/authContext";
import { useWishlist } from "@/contexts/wishlist/wishlistContext";
import { useCart } from "@/contexts/cart/cartContext";

import { ArrowRight, Heart, Package, Star } from "lucide-react";
import { Button } from "../ui";
import { getImageUrl } from "@/lib/imageUrl";
import Image from "next/image";
import Link from "next/link";

import { Product } from "@/features/product/types";
import { useProducts } from "@/features/product/hooks/useProducts";

export default function FeaturedProducts() {
  const { user } = useAuth();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { addItem } = useCart();

  // Use cached product data.
  const { data: products = [], isLoading: loading } = useProducts({});

  console.log("Featured Products:", products);
  const loggedInUser = user?.id;
  const sellerId = products[0]?.sellerId;
  const seller = sellerId === loggedInUser;

  const handleAddToCart = async (product: Product) => {
    if (!user) {
      window.location.href = "/auth/login?redirect=/";
      return;
    }

    if (!product.available || product.stock <= 0) {
      return;
    }

    try {
      await addItem(product.id, 1);
    } catch (error) {
      console.error("Failed to add product to cart:", error);
    }
  };

  const handleWishlist = async (productId: number) => {
    try {
      await toggleWishlist(productId);
    } catch (error) {
      console.error("Failed to update wishlist:", error);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Handpicked for you
          </p>

          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Featured products
          </h2>
        </div>

        <Link
          href="/shop/products"
          className="flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl bg-white">
              <div className="h-52 animate-pulse bg-slate-100" />

              <div className="space-y-3 p-4">
                <div className="h-4 animate-pulse rounded bg-slate-100" />
                <div className="h-5 w-24 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300" />

          <p className="mt-3 font-semibold text-slate-700">
            No products available yet
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Check back soon for new products.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.slice(0, 9).map((product: Product) => (
            <div
              key={product.id}
              className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <Link
                href={`/shop/product/${product.id}`}
                className="relative block aspect-square overflow-hidden bg-emerald-300"
              >
                <Image
                  src={getImageUrl(product.imageUrl)}
                  alt={product.title}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />

                {!seller && loggedInUser && (
                  <button
                    type="button"
                    aria-label={
                      isWishlisted(product.id)
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                    }
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      handleWishlist(product.id);
                    }}
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm transition hover:scale-105"
                  >
                    <Heart
                      className={
                        isWishlisted(product.id)
                          ? "h-4 w-4 fill-red-500 text-red-500"
                          : "h-4 w-4 text-slate-500"
                      }
                    />
                  </button>
                )}

                {product.stock > 0 && product.stock <= 3 && (
                  <span className="absolute bottom-3 left-3 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-800">
                    Only {product.stock} left
                  </span>
                )}

                {!product.available && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-800">
                      Unavailable
                    </span>
                  </div>
                )}
              </Link>

              <div className="p-4">
                {product.category && (
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    {product.category.name}
                  </p>
                )}

                <Link href={`/shop/product/${product.id}`}>
                  <h3 className="line-clamp-2 min-h-[40px] text-sm font-semibold leading-5 text-slate-800 hover:text-emerald-700">
                    {product.title}
                  </h3>
                </Link>

                <p className="mt-2 text-lg font-black text-slate-900">
                  ₵{Number(product.price).toLocaleString("en-GH")}
                </p>

                <div className="mt-3 flex items-center gap-1 text-xs text-slate-400">
                  <Star
                    className={`h-3.5 w-3.5 ${
                      product.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    }`}
                  />

                  {product.rating ? (
                    <span className="font-semibold text-slate-700">
                      {typeof product.rating === "object"
                        ? Number(product.rating.rating ?? 0).toFixed(1)
                        : Number(product.rating).toFixed(1)}
                    </span>
                  ) : (
                    <span>No ratings yet</span>
                  )}
                </div>

                <div className="mt-3">
                  {!seller && (
                    <Button
                      size="sm"
                      disabled={!product.available || product.stock <= 0}
                      onClick={() => handleAddToCart(product)}
                      className="w-full rounded-lg bg-emerald-700 text-xs text-white hover:bg-emerald-800"
                    >
                      {user ? "Add to cart" : "Sign in to add"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
