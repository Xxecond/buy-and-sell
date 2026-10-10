"use client";
import { useState, useEffect } from "react";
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
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import {
  getProductById,
  getProductsByCategory,
} from "@/features/product/services/prod";
import ReviewSection from "@/features/review/services/component/ReviewSection";
import { useProductReviews } from "@/features/review/hooks/useProductReviews";
import ProductRating from "@/features/review/components/ProductRating";
import { Product } from "@/features/product/type";
export default function ProductDetailPage() {
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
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
        setSelectedImage(0);
        setQuantity(1);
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
   *
   * Uses the category endpoint so we only
   * receive products from the same category.
   */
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
  /*
   * Product not found
   */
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
            Back to Products
          </Link>
        </div>
      </main>
    );
  }
  const stock = Number(product.stock ?? 0);
  const sizes = Array.isArray(product.sizes) ? product.sizes : [];
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const isOutOfStock = !product.available || stock <= 0;
  /*
   * Product images
   *
   * Prefer the product image records.
   * If there are no image records, use
   * the legacy imageUrl field.
   */
  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : product.imageUrl
        ? [
            {
              id: 0,
              url: product.imageUrl,
              publicId: null,
              sortOrder: 0,
              isPrimary: true,
            },
          ]
        : [];
  const currentImage = productImages[selectedImage]?.url || product.imageUrl;
  const currentImageUrl = getImageUrl(currentImage);
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {/* Back */}
        <Link
          href="/shop/products"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
        {/* Product */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          {/* ================= IMAGE GALLERY ================= */}
          <div className="min-w-0">
            {/* Main image */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
              <div className="relative flex h-[390px] items-center justify-center bg-slate-100 sm:h-[520px]">
                {currentImageUrl ? (
                  <img
                    src={currentImageUrl}
                    alt={product.title}
                    className="h-full w-full object-contain transition duration-300"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="text-center text-slate-400">
                    <Package className="mx-auto mb-2 h-12 w-12" />
                    <span className="text-sm">No image available</span>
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
                  className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/95 shadow-md backdrop-blur transition hover:scale-105 hover:shadow-lg"
                >
                  <Heart
                    className={
                      isWishlisted(product.id)
                        ? "h-5 w-5 fill-red-500 text-red-500"
                        : "h-5 w-5 text-slate-500"
                    }
                  />
                </button>
                {/* Stock badge */}
                {isOutOfStock && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-950/25">
                    <span className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-800 shadow-lg">
                      Out of stock
                    </span>
                  </div>
                )}
                {!isOutOfStock && stock <= 5 && (
                  <div className="absolute bottom-4 left-4">
                    <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-orange-600 shadow-sm backdrop-blur">
                      Only {stock} left
                    </span>
                  </div>
                )}
              </div>
            </div>
            {/* Thumbnails */}
            {productImages.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {productImages.map((image, index) => {
                  const thumbnailUrl = getImageUrl(image.url);
                  return (
                    <button
                      key={image.id || index}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      aria-label={`View image ${index + 1}`}
                      className={`group relative overflow-hidden rounded-2xl border-2 bg-white transition ${
                        selectedImage === index
                          ? "border-emerald-700 shadow-sm"
                          : "border-transparent hover:border-slate-300"
                      }`}
                    >
                      <div className="relative h-20 sm:h-24">
                        {thumbnailUrl ? (
                          <img
                            src={thumbnailUrl}
                            alt={`${product.title} image ${index + 1}`}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-slate-300">
                            <Package className="h-6 w-6" />
                          </div>
                        )}
                      </div>
                      {selectedImage === index && (
                        <div className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-700 text-white">
                          <Check className="h-3 w-3" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          {/* ================= PRODUCT INFORMATION ================= */}
          <div className="min-w-0 lg:py-2">
            <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
              {/* Category */}
              {product.category?.name && (
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                  {product.category.name}
                </p>
              )}
              {/* Title */}
              <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                {product.title}
              </h1>
              {/* Rating */}
              <div className="mt-3">
                <ProductRating
                  rating={averageRating}
                  reviewCount={reviews.length}
                  loading={reviewsLoading}
                />
              </div>
              {/* Price */}
              <div className="mt-5 border-b border-slate-100 pb-5">
                <p className="text-3xl font-black tracking-tight text-slate-900">
                  ₵
                  {Number(product.price).toLocaleString("en-GH", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
              {/* Description */}
              <div className="py-5">
                <p className="text-sm leading-7 text-slate-600">
                  {product.description}
                </p>
              </div>
              {/* Stock */}
              <div className="mb-6">
                {stock > 0 && product.available ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-50" />
                    <span className="text-sm font-bold text-emerald-700">
                      In stock
                    </span>
                    {stock <= 5 && (
                      <span className="text-xs font-medium text-orange-600">
                        Only {stock} left
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500 ring-4 ring-red-50" />
                    <span className="text-sm font-bold text-red-600">
                      Currently unavailable
                    </span>
                  </div>
                )}
              </div>
              {/* Color */}
              {colors.length > 0 && (
                <div className="mb-6">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-800">Color</p>
                    <span className="text-xs font-medium text-slate-400">
                      {selectedColor}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color: string, index: number) => (
                      <button
                        key={`${color}-${index}`}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                          selectedColor === color
                            ? "border-emerald-700 bg-emerald-50 text-emerald-700 shadow-sm"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {/* Size */}
              {sizes.length > 0 && (
                <div className="mb-6">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-800">Size</p>
                    <span className="text-xs font-medium text-slate-400">
                      {selectedSize || "Select a size"}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {sizes.map((size: string, index: number) => (
                      <button
                        key={`${size}-${index}`}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                          selectedSize === size
                            ? "border-emerald-700 bg-emerald-50 text-emerald-700 shadow-sm"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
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
                <p className="mb-3 text-sm font-bold text-slate-800">
                  Quantity
                </p>
                <div className="flex w-fit items-center rounded-xl border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="flex h-11 w-11 items-center justify-center text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="flex h-11 w-12 items-center justify-center border-x border-slate-200 text-sm font-black text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                    disabled={quantity >= stock || stock <= 0}
                    className="flex h-11 w-11 items-center justify-center text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {/* Actions */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Button
                  onClick={handleAddToCart}
                  variant="outline"
                  size="lg"
                  className={`h-12 rounded-xl font-bold transition ${
                    addedToCart
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
                      : "border-slate-200 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                  }`}
                  disabled={cartLoading || addedToCart || isOutOfStock}
                >
                  {addedToCart ? (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      {cartLoading ? "Adding..." : "Add to Cart"}
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleBuyNow}
                  size="lg"
                  className="h-12 rounded-xl bg-emerald-700 font-bold shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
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
                <div className="mt-5 rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50 p-4">
                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white">
                      <ShoppingCart className="h-4 w-4 text-emerald-700" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Login to continue
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-600">
                        Log in to save your cart and complete checkout.
                        <Link
                          href="/auth/login"
                          className="ml-1 font-bold text-emerald-700 underline underline-offset-2"
                        >
                          Login
                        </Link>
                      </p>
                    </div>
                  </div>
                </div>
              )}
              {/* Benefits */}
              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-6 sm:grid-cols-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                    <ShieldCheck className="h-4 w-4 text-emerald-700" />
                  </div>
                  <span className="text-xs font-semibold text-slate-600">
                    Secure checkout
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                    <Truck className="h-4 w-4 text-emerald-700" />
                  </div>
                  <span className="text-xs font-semibold text-slate-600">
                    Reliable delivery
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                    <RotateCcw className="h-4 w-4 text-emerald-700" />
                  </div>
                  <span className="text-xs font-semibold text-slate-600">
                    Easy shopping
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Reviews */}
        <section className="mt-10 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:mt-12 sm:p-7 lg:p-8">
          <ReviewSection productId={product.id} />
        </section>
        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12 pb-8 sm:mt-16">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                  More to explore
                </p>
                <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">
                  You may also like
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  More products from the same category.
                </p>
              </div>
              <Link
                href="/shop/products"
                className="hidden items-center gap-1 text-sm font-bold text-emerald-700 transition hover:text-emerald-800 sm:inline-flex"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {relatedProducts.map((relatedProduct) => {
                /*
                 * Prefer the primary image.
                 * Fall back to imageUrl.
                 */
                const relatedImage =
                  relatedProduct.images?.find((image) => image.isPrimary)
                    ?.url || relatedProduct.imageUrl;
                const relatedImageUrl = getImageUrl(relatedImage);
                return (
                  <Link
                    key={relatedProduct.id}
                    href={`/product/${relatedProduct.id}`}
                    className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-100 hover:shadow-md"
                  >
                    <div className="relative h-48 overflow-hidden bg-slate-100 sm:h-56">
                      {relatedImageUrl ? (
                        <img
                          src={relatedImageUrl}
                          alt={relatedProduct.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-300">
                          <Package className="h-9 w-9" />
                        </div>
                      )}
                      {relatedProduct.available &&
                        Number(relatedProduct.stock) > 0 && (
                          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-emerald-700 shadow-sm backdrop-blur">
                            Available
                          </span>
                        )}
                    </div>
                    <div className="p-3.5 sm:p-4">
                      {relatedProduct.category?.name && (
                        <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                          {relatedProduct.category.name}
                        </p>
                      )}
                      <h3 className="line-clamp-2 min-h-[40px] text-sm font-bold text-slate-800 transition group-hover:text-emerald-700">
                        {relatedProduct.title}
                      </h3>
                      <p className="mt-2 text-base font-black text-slate-900">
                        ₵
                        {Number(relatedProduct.price).toLocaleString("en-GH", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
