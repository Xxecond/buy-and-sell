"use client";

import { useState, useEffect } from "react";
import {
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  ArrowLeft,
  Package,
} from "lucide-react";

import { getImageUrl } from "@/lib/imageUrl";

import { Button } from "@/components/ui/button";

import { useAuth } from "@/contexts/auth/authContext";
import { useCart } from "@/contexts/cart/cartContext";
import { useWishlist } from "@/contexts/wishlist/wishlistContext";

import Link from "next/link";
import { useRouter, useParams } from "next/navigation";

import {
  getProductById,
  getAllProducts,
} from "@/features/product/services/prod";

import ReviewSection from "@/features/review/services/component/ReviewSection";
import { useProductReviews } from "@/features/review/hooks/useProductReviews";
import ProductRating from "@/features/review/components/ProductRating";
import { Product } from "@/features/product/type";

export default function ProductDetailPage() {
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("White");

  const [quantity, setQuantity] = useState(1);

  const [addedToCart, setAddedToCart] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  // Selected product image
  const [selectedImage, setSelectedImage] = useState(0);

  const { user } = useAuth();
  const { addItem } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const router = useRouter();
  const params = useParams();

  const productId = Number(params.id);

  /*
   * Reviews
   */
  const {
    reviews,
    loading: reviewsLoading,
    averageRating,
  } = useProductReviews(productId);

  /*
   * Fetch product
   */
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);

        const data = await getProductById(productId);

        setProduct(data);

        // Always start with the primary image
        setSelectedImage(0);
      } catch (error) {
        console.error("Failed to fetch product:", error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  /*
   * Fetch related products
   */
  useEffect(() => {
    if (!product?.category?.name) {
      return;
    }

    const fetchRelatedProducts = async () => {
      if (!product?.category?.name) {
        setRelatedProducts([]);
        return;
      }

      try {
        const data = await getAllProducts({
          category: product.category.name,
        });

        const related = data
          .filter((item: Product) => item.id !== product.id)
          .slice(0, 4);

        setRelatedProducts(related);
      } catch (error) {
        console.error("Failed to load related products:", error);

        setRelatedProducts([]);
      }
    };

    fetchRelatedProducts();
  }, [product]);

  /*
   * Add to cart
   */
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

  /*
   * Buy now
   */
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

  /*
   * Wishlist
   */
  const handleWishlist = async () => {
    if (!product) return;

    try {
      await toggleWishlist(product.id);
    } catch (error) {
      console.error("Failed to update wishlist:", error);
    }
  };

  /*
   * Loading state
   */
  if (loading) {
    return (
      <main className="min-h-screen px-4 py-10 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse">
            <div className="mb-6 h-5 w-32 rounded bg-gray-200" />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="h-96 rounded-2xl bg-gray-200 lg:h-[500px]" />

              <div className="space-y-5">
                <div className="h-5 w-24 rounded bg-gray-200" />

                <div className="h-10 w-3/4 rounded bg-gray-200" />

                <div className="h-8 w-32 rounded bg-gray-200" />

                <div className="h-24 rounded bg-gray-200" />

                <div className="h-12 rounded bg-gray-200" />

                <div className="h-12 rounded bg-gray-200" />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /*
   * Product not found
   */
  if (!product) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <Package size={42} className="mx-auto mb-4 text-gray-300" />

          <h2 className="text-xl font-semibold text-gray-800">
            Product not found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            The product you're looking for doesn't exist or is no longer
            available.
          </p>

          <Link
            href="/shop/products"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
          >
            <ArrowLeft size={16} />
            Back to Products
          </Link>
        </div>
      </main>
    );
  }

  const stock = Number(product.stock ?? 0);

  const sizes = Array.isArray(product.sizes) ? product.sizes : [];

  const colors = Array.isArray(product.colors) ? product.colors : ["White"];

  const isOutOfStock = !product.available || stock <= 0;

  /*
   * Product images
   *
   * New products use product.images.
   * Older products can still fall back to imageUrl.
   */
  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : product.imageUrl
        ? [
            {
              id: 0,
              url: product.imageUrl,
              sortOrder: 0,
              isPrimary: true,
            },
          ]
        : [];

  const currentImage = productImages[selectedImage]?.url || product.imageUrl;

  return (
    <main className="min-h-screen px-4 py-6 lg:px-20">
      <div className="mx-auto max-w-7xl">
        {/* Back button */}
        <Link
          href="/shop/products"
          className="mb-6 flex items-center gap-2 text-gray-600 transition hover:text-emerald-700"
        >
          <ArrowLeft size={20} />

          <span className="text-sm">Back to Products</span>
        </Link>

        {/* Product */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Product Images */}
          <div>
            {/* Main image */}
            <div className="relative mb-4 flex h-96 items-center justify-center overflow-hidden rounded-2xl bg-gray-100 lg:h-[500px]">
              {currentImage ? (
                <img
                  src={getImageUrl(currentImage)}
                  alt={product.title}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="text-center text-gray-400">
                  <Package size={48} className="mx-auto mb-2" />

                  <span>No image</span>
                </div>
              )}

              {/* Wishlist */}
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={
                  isWishlisted(product.id)
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm transition hover:scale-105"
              >
                <Heart
                  size={20}
                  className={
                    isWishlisted(product.id)
                      ? "fill-red-500 text-red-500"
                      : "text-gray-400"
                  }
                />
              </button>

              {/* Out of stock overlay */}
              {isOutOfStock && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <span className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 shadow">
                    Out of stock
                  </span>
                </div>
              )}
            </div>

            {/* Image thumbnails */}
            {productImages.length > 1 && (
              <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                {productImages.map((image, index) => (
                  <button
                    key={image.id || index}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    className={`overflow-hidden rounded-xl border-2 transition ${
                      selectedImage === index
                        ? "border-emerald-700"
                        : "border-transparent hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={getImageUrl(image.url)}
                      alt={`${product.title} image ${index + 1}`}
                      className="h-20 w-full object-cover sm:h-24"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            {/* Category + title */}
            <div className="mb-4">
              {product.category?.name && (
                <p className="mb-1 text-sm font-medium text-emerald-700">
                  {product.category.name}
                </p>
              )}

              <h1 className="mb-3 text-2xl font-bold text-gray-800 lg:text-3xl">
                {product.title}
              </h1>

              {/* Real rating */}
              <ProductRating
                rating={averageRating}
                reviewCount={reviews.length}
                loading={reviewsLoading}
              />

              {/* Price */}
              <p className="text-3xl font-bold text-gray-900">
                ₵
                {Number(product.price).toLocaleString("en-GH", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>

            {/* Description */}
            <div className="mb-6">
              <p className="leading-relaxed text-gray-600">
                {product.description}
              </p>
            </div>

            {/* Stock */}
            <div className="mb-6">
              {stock > 0 && product.available ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />

                  <span className="text-sm font-medium text-emerald-700">
                    In stock
                  </span>

                  {stock <= 5 && (
                    <span className="text-sm text-orange-600">
                      Only {stock} left
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500" />

                  <span className="text-sm font-medium text-red-600">
                    Out of stock
                  </span>
                </div>
              )}
            </div>

            {/* Color Selection */}
            {colors.length > 0 && (
              <div className="mb-6">
                <p className="mb-2 text-sm font-semibold text-gray-800">
                  Color: {selectedColor}
                </p>

                <div className="flex flex-wrap gap-2">
                  {colors.map((color: string, index: number) => (
                    <button
                      key={`${color}-${index}`}
                      onClick={() => setSelectedColor(color)}
                      className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                        selectedColor === color
                          ? "border-emerald-700 bg-emerald-50 text-emerald-700"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {sizes.length > 0 && (
              <div className="mb-6">
                <p className="mb-2 text-sm font-semibold text-gray-800">
                  Size: {selectedSize || "Select size"}
                </p>

                <div className="grid grid-cols-6 gap-2">
                  {sizes.map((size: string, index: number) => (
                    <button
                      key={`${size}-${index}`}
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-xl border py-2 text-sm font-medium transition ${
                        selectedSize === size
                          ? "border-emerald-700 bg-emerald-50 text-emerald-700"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-6">
              <p className="mb-2 text-sm font-semibold text-gray-800">
                Quantity
              </p>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
                >
                  <Minus size={16} />
                </button>

                <span className="w-8 text-center text-lg font-semibold">
                  {quantity}
                </span>

                <button
                  onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                  disabled={quantity >= stock || stock <= 0}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mb-8 flex flex-col gap-3 lg:flex-row">
              <Button
                onClick={handleAddToCart}
                variant="outline"
                size="lg"
                className="flex-1"
                disabled={cartLoading || addedToCart || isOutOfStock}
              >
                <ShoppingCart size={18} className="mr-2" />

                {cartLoading
                  ? "Adding..."
                  : addedToCart
                    ? "Added!"
                    : "Add to Cart"}
              </Button>

              <Button
                onClick={handleBuyNow}
                size="lg"
                className="flex-1"
                disabled={cartLoading || isOutOfStock}
              >
                {cartLoading
                  ? "Processing..."
                  : user
                    ? "Buy Now"
                    : "Buy Now (Login Required)"}
              </Button>
            </div>

            {/* Guest notice */}
            {!user && (
              <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-sm text-emerald-700">
                  <strong>Login Required:</strong> Log in to add products to
                  your persistent cart and checkout.
                  <Link href="/auth/login" className="font-medium underline">
                    {" "}
                    Login
                  </Link>
                </p>
              </div>
            )}

            {/* Features */}
            <div>
              <p className="mb-3 text-sm font-semibold text-gray-800">
                Features
              </p>

              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-700" />
                  Secure checkout
                </li>

                <li className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-700" />
                  Persistent shopping cart
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <ReviewSection productId={product.id} />

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-gray-900">
                You may also like
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                More products from the same category.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {relatedProducts.map((relatedProduct) => (
                <Link
                  key={relatedProduct.id}
                  href={`/product/${relatedProduct.id}`}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="h-48 overflow-hidden bg-gray-100 lg:h-56">
                    {relatedProduct.imageUrl ? (
                      <img
                        src={getImageUrl(relatedProduct.imageUrl)}
                        alt={relatedProduct.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400">
                        <Package size={36} />
                      </div>
                    )}
                  </div>

                  <div className="p-3">
                    <h3 className="line-clamp-2 text-sm font-semibold text-gray-800 transition group-hover:text-emerald-700">
                      {relatedProduct.title}
                    </h3>

                    <p className="mt-2 font-bold text-gray-900">
                      ₵
                      {Number(relatedProduct.price).toLocaleString("en-GH", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
