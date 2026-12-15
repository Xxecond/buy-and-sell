"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";

import {
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  ArrowLeft,
  ArrowRight,
  Package,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
} from "lucide-react";

import { getImageUrl } from "@/lib/imageUrl";
import { Button } from "@/components/ui/button";

import { useAuth } from "@/contexts/auth/authContext";
import { useCart } from "@/contexts/cart/cartContext";
import { useWishlist } from "@/contexts/wishlist/wishlistContext";

import { getProductsByCategory } from "@/features/product/services/prod";
import { useProduct } from "@/features/product/hooks/useProduct";
import { Product , ProductImage } from "@/features/product/types";



import ReviewSection from "@/features/review/services/component/ReviewSection";
import { useProductReviews } from "@/features/review/hooks/useProductReviews";
import ProductRating from "@/features/review/components/ProductRating";

export default function ProductDetailPage() {
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);

  const { user } = useAuth();
  const { addItem } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const router = useRouter();
  const params = useParams();

  const productId = Number(params.id);

  const { data: product, isLoading: loading } = useProduct(productId);

  const seller = product?.sellerId === user?.id;

  const {
    reviews,
    loading: reviewsLoading,
    averageRating,
  } = useProductReviews(productId);

  // Fetch related products
  useEffect(() => {
    if (!product?.category?.name) {
      setRelatedProducts([]);
      return;
    }

    const fetchRelatedProducts = async () => {
      try {
        const slug = product
          .category!.name.toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");

        const data = await getProductsByCategory(slug);

        const related = (data.products || [])
          .filter((item: Product) => item.id !== product.id)
          .slice(0, 4);

        setRelatedProducts(related);
      } catch (error) {
        console.error("Failed to load related products:", error);
        setRelatedProducts([]);
      }
    };

    void fetchRelatedProducts();
  }, [product]);

  // Reset image and quantity when product changes
  useEffect(() => {
    if (product) {
      setSelectedImage(0);
      setQuantity(1);
    }
  }, [product]);

  // Add to cart
  const handleAddToCart = async () => {
    if (!product) return;

    try {
      setCartLoading(true);

      await addItem(product.id, quantity);

      setAddedToCart(true);

      setTimeout(() => {
        setAddedToCart(false);
      }, 2000);
    } catch (error: any) {
      console.error("Failed to add product to cart:", error);

      alert(error?.response?.data?.message || "Failed to add product to cart.");
    } finally {
      setCartLoading(false);
    }
  };

  // Buy now
  const handleBuyNow = async () => {
    if (!product) return;

    if (!user) {
      router.push(`/auth/login?redirect=/shop/checkout`);
      return;
    }

    try {
      setCartLoading(true);

      await addItem(product.id, quantity);

      router.push("/shop/checkout");
    } catch (error: any) {
      console.error("Failed to add product:", error);

      alert(error?.response?.data?.message || "Failed to add product to cart.");

      setCartLoading(false);
    }
  };

  // Wishlist
  const handleWishlist = async () => {
    if (!product) return;

    try {
      await toggleWishlist(product.id);
    } catch (error) {
      console.error("Failed to update wishlist:", error);
    }
  };

  // Loading state
  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse">
            <div className="mb-7 h-4 w-32 rounded bg-slate-200" />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
              <div className="h-[420px] rounded-3xl bg-slate-200 sm:h-[520px]" />

              <div className="space-y-5 py-2">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-10 w-4/5 rounded bg-slate-200" />
                <div className="h-6 w-28 rounded bg-slate-200" />
                <div className="h-20 rounded-2xl bg-slate-200" />
                <div className="h-8 w-32 rounded bg-slate-200" />
                <div className="h-12 rounded-xl bg-slate-200" />
                <div className="h-12 rounded-xl bg-slate-200" />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Product not found
  if (!product) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-3xl border border-slate-100 bg-white px-6 py-12 text-center shadow-sm sm:px-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-50">
            <Package className="h-9 w-9 text-slate-300" />
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
            Marketplace
          </p>

          <h2 className="mt-2 text-2xl font-black text-slate-900">
            Product not found
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            The product you&apos;re looking for doesn&apos;t exist or is no
            longer available.
          </p>

          <Link
            href="/shop/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
          >
            <ArrowLeft className="h-4 w-4" />
            All Products
          </Link>
        </div>
      </main>
    );
  }

  const stock = Number(product.stock ?? 0);

  const sizes = Array.isArray(product.sizes) ? product.sizes : [];
  const colors = Array.isArray(product.colors) ? product.colors : [];

  const isOutOfStock = !product.available || stock <= 0;

  const productImages: ProductImage[] =
  product.images && product.images.length > 0
    ? product.images
    : product.imageUrl
      ? [
          {
            id: 0,
            url: product.imageUrl,
            processedUrl: null,
            publicId: null,
            sortOrder: 0,
            isPrimary: true,
          },
        ]
      : [];
      
  const currentImage =
    productImages[selectedImage]?.processedUrl ||
    productImages[selectedImage]?.url ||
    product.imageUrl;

  const currentImageUrl = getImageUrl(currentImage);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <Link
          href="/shop/products"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          All Products
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Product Images */}
          <div className="flex flex-col items-center justify-center overflow-hidden">
            <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-slate-100 min-[570px]:max-[1024px]:w-[30rem]">
              {currentImageUrl ? (
                <Image
                  src={currentImageUrl}
                  alt={product.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              ) : (
                <Package className="h-14 w-14 text-slate-300" />
              )}
            </div>

            {productImages.length > 1 && (
              <div className="mt-4 grid w-full max-w-xl grid-cols-4 gap-3">
                {productImages.map((image, index) => {
                  const thumbnailUrl = getImageUrl(
                    image.processedUrl || image.url,
                  );

                  return (
                    <button
                      key={image.id || index}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      className={`relative aspect-square overflow-hidden rounded-2xl border bg-white transition ${
                        selectedImage === index
                          ? "border-emerald-500 ring-2 ring-emerald-100"
                          : "border-slate-200"
                      }`}
                    >
                      <Image
                        src={thumbnailUrl}
                        alt={`${product.title} view ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2">
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700">
                {product.category?.name || "General"}
              </span>

              {isOutOfStock && (
                <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-red-600">
                  Sold out
                </span>
              )}
            </div>

            <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              {product.title}
            </h1>

            <div className="mt-4 flex items-center gap-3">
              <ProductRating
                rating={averageRating}
                reviewCount={reviews.length}
                loading={reviewsLoading}
              />
            </div>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="text-3xl font-black text-slate-900">
                GH₵ {Number(product.price).toLocaleString("en-GH")}
              </span>
            </div>

            <p className="mt-6 text-base leading-7 text-slate-600">
              {product.description}
            </p>

            <div className="mt-8 space-y-5">
              {/* Sizes */}
              {sizes.length > 0 && (
                <div>
                  <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-slate-500">
                    Size
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {sizes.map((size: string) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                          selectedSize === size
                            ? "border-emerald-700 bg-emerald-700 text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors */}
              {colors.length > 0 && (
                <div>
                  <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-slate-500">
                    Color
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {colors.map((color: string) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                          selectedColor === color
                            ? "border-emerald-700 bg-emerald-700 text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              {user && !seller && (
                <div>
                  <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-slate-500">
                    Quantity
                  </p>

                  <div className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-2">
                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition hover:bg-slate-200"
                      onClick={() =>
                        setQuantity((value) => Math.max(1, value - 1))
                      }
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>

                    <span className="min-w-8 text-center text-base font-bold text-slate-900">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition hover:bg-slate-200"
                      onClick={() =>
                        setQuantity((value) => Math.min(stock || 1, value + 1))
                      }
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Buyer Actions */}
            {!seller && user && (
              <>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  {user && (
                    <Button
                      onClick={handleAddToCart}
                      variant="outline"
                      disabled={isOutOfStock || cartLoading}
                      className="flex-1 rounded-2xl"
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />

                      {cartLoading
                        ? "Adding..."
                        : addedToCart
                          ? "Added to Cart"
                          : "Add to Cart"}
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    onClick={handleWishlist}
                    className="flex-1 rounded-xl"
                  >
                    <Heart
                      className={`mr-2 h-4 w-4 ${
                        isWishlisted(product.id)
                          ? "fill-rose-500 text-rose-500"
                          : "text-slate-600"
                      }`}
                    />

                    {isWishlisted(product.id) ? "Saved" : "Save"}
                  </Button>
                </div>

                {user && (
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button
                      onClick={handleBuyNow}
                      variant="special"
                      disabled={isOutOfStock || cartLoading}
                      className="flex-1 rounded-xl"
                    >
                      Buy Now
                    </Button>
                  </div>
                )}
              </>
            )}

            {/* Shopping Benefits */}
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-3">
                <ShieldCheck className="mb-2 h-5 w-5 text-emerald-600" />

                <p className="text-sm font-bold text-slate-900">
                  Secure Shopping
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-3">
                <Truck className="mb-2 h-5 w-5 text-emerald-600" />

                <p className="text-sm font-bold text-slate-900">
                  Fast Delivery
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-3">
                <RotateCcw className="mb-2 h-5 w-5 text-emerald-600" />

                <p className="text-sm font-bold text-slate-900">Easy Returns</p>
              </div>
            </div>
          </div>
        </div>

        {/* Why Shoppers Love It */}
        <div className="mt-12 border-t border-slate-200 pt-8">
          <div className="mb-5 flex items-center gap-2">
            <Check className="h-5 w-5 text-emerald-600" />

            <h2 className="text-xl font-black text-slate-900">
              Why shoppers love it
            </h2>
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-8">
          <ReviewSection productId={product.id} />
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-16">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900">
                You may also like
              </h2>

              <Link
                href="/shop/products"
                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((relatedProduct: Product) => {
                const primaryImage = relatedProduct.images?.find(
                  (image: ProductImage) => image.isPrimary,
                );

                const relatedImage =
                  primaryImage?.processedUrl ||
                  primaryImage?.url ||
                  relatedProduct.imageUrl;

                return (
                  <article
                    key={relatedProduct.id}
                    className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <Link
                      href={`/shop/product/${relatedProduct.id}`}
                      className="block"
                    >
                      <div className="relative aspect-square overflow-hidden bg-slate-100">
                        <Image
                          src={getImageUrl(relatedImage)}
                          alt={relatedProduct.title}
                          fill
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      </div>

                      <div className="space-y-3 p-4">
                        <h3 className="line-clamp-2 text-base font-bold text-slate-900">
                          {relatedProduct.title}
                        </h3>

                        <p className="text-lg font-black text-slate-900">
                          GH₵{" "}
                          {Number(relatedProduct.price).toLocaleString("en-GH")}
                        </p>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
