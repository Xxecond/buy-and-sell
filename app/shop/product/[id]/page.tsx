"use client";

import { useState, useEffect } from "react";
import {
  Star,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth/authContext";
import { useCart } from "@/contexts/cart/cartContext";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { getProductById } from "@/features/product/services/prod";

export default function ProductDetailPage() {
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("White");
  const [quantity, setQuantity] = useState(1);
  const [liked, setLiked] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();
  const { addItem } = useCart();

  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await getProductById(Number(params.id));

        setProduct(data);
      } catch (error) {
        console.error("Failed to fetch product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [params.id]);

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

      alert(
        error?.response?.data?.message ||
          "Failed to add product to cart."
      );
    } finally {
      setCartLoading(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;

    if (!user) {
      router.push(
        "/auth/login?redirect=/shop/checkout"
      );

      return;
    }

    try {
      setCartLoading(true);

      await addItem(product.id, quantity);

      router.push("/shop/checkout");
    } catch (error: any) {
      console.error("Failed to add product:", error);

      alert(
        error?.response?.data?.message ||
          "Failed to add product to cart."
      );

      setCartLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center">
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-10 text-center">
        Product not found.
      </div>
    );
  }

  const stock = Number(product.stock ?? 0);

  const sizes = Array.isArray(product.sizes)
    ? product.sizes
    : [];

  const colors = Array.isArray(product.colors)
    ? product.colors
    : ["White"];

  const imageUrl = product.imageUrl;

  return (
    <div className="px-4 lg:px-20 py-6">
      {/* Back button */}
      <Link
        href="/shop/products"
        className="flex items-center gap-2 text-gray-600 hover:text-emerald-700 transition mb-6"
      >
        <ArrowLeft size={20} />

        <span className="text-sm">
          Back to Products
        </span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Product Image */}
        <div>
          <div className="relative bg-gray-100 rounded-2xl h-96 lg:h-[500px] flex items-center justify-center mb-4 overflow-hidden">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={product.title}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-gray-400">
                No image
              </span>
            )}

            <button
              onClick={() => setLiked(!liked)}
              className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm"
            >
              <Heart
                size={20}
                className={
                  liked
                    ? "fill-red-500 text-red-500"
                    : "text-gray-400"
                }
              />
            </button>
          </div>
        </div>

        {/* Product Info */}
        <div>
          <div className="mb-4">
            <p className="text-sm text-emerald-700 font-medium mb-1">
              {product.category?.name}
            </p>

            <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-2">
              {product.title}
            </h1>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1">
                <Star
                  size={16}
                  className="fill-yellow-400 text-yellow-400"
                />

                <span className="text-sm font-medium">
                  -
                </span>
              </div>

              <span className="text-sm text-gray-500">
                No reviews yet
              </span>
            </div>

            <p className="text-3xl font-bold text-gray-900">
              ₵
              {Number(product.price).toLocaleString(
                "en-GH"
              )}
            </p>
          </div>

          {/* Description */}
          <div className="mb-6">
            <p className="text-gray-600 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Color Selection */}
          <div className="mb-6">
            <p className="text-sm font-semibold text-gray-800 mb-2">
              Color: {selectedColor}
            </p>

            <div className="flex gap-2">
              {colors.map(
                (color: string, index: number) => (
                  <button
                    key={`${color}-${index}`}
                    onClick={() =>
                      setSelectedColor(color)
                    }
                    className={`px-4 py-2 border rounded-xl text-sm font-medium transition ${
                      selectedColor === color
                        ? "border-emerald-700 bg-emerald-50 text-emerald-700"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {color}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Size Selection */}
          {sizes.length > 0 && (
            <div className="mb-6">
              <p className="text-sm font-semibold text-gray-800 mb-2">
                Size:{" "}
                {selectedSize || "Select size"}
              </p>

              <div className="grid grid-cols-6 gap-2">
                {sizes.map(
                  (size: string, index: number) => (
                    <button
                      key={`${size}-${index}`}
                      onClick={() =>
                        setSelectedSize(size)
                      }
                      className={`py-2 border rounded-xl text-sm font-medium transition ${
                        selectedSize === size
                          ? "border-emerald-700 bg-emerald-50 text-emerald-700"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {size}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {/* Stock */}
          <div className="mb-6">
            {stock > 0 ? (
              <p className="text-sm text-gray-600">
                {stock}{" "}
                {stock === 1
                  ? "item"
                  : "items"}{" "}
                available
              </p>
            ) : (
              <p className="text-sm font-medium text-red-600">
                Out of stock
              </p>
            )}
          </div>

          {/* Quantity */}
          <div className="mb-6">
            <p className="text-sm font-semibold text-gray-800 mb-2">
              Quantity
            </p>

            <div className="flex items-center gap-3">
              <button
                onClick={() =>
                  setQuantity(
                    Math.max(1, quantity - 1)
                  )
                }
                disabled={quantity <= 1}
                className="w-10 h-10 border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
              >
                <Minus size={16} />
              </button>

              <span className="text-lg font-semibold w-8 text-center">
                {quantity}
              </span>

              <button
                onClick={() =>
                  setQuantity(
                    Math.min(
                      stock,
                      quantity + 1
                    )
                  )
                }
                disabled={
                  quantity >= stock ||
                  stock <= 0
                }
                className="w-10 h-10 border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 disabled:opacity-40"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col lg:flex-row gap-3 mb-8">
            <Button
              onClick={handleAddToCart}
              variant="outline"
              size="lg"
              className="flex-1"
              disabled={
                cartLoading ||
                addedToCart ||
                stock <= 0
              }
            >
              <ShoppingCart
                size={18}
                className="mr-2"
              />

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
              disabled={
                cartLoading ||
                stock <= 0
              }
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
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-emerald-700">
                <strong>
                  Login Required:
                </strong>{" "}
                Log in to add products to your
                persistent cart and checkout.
                <Link
                  href="/auth/login"
                  className="underline font-medium"
                >
                  {" "}
                  Login
                </Link>
              </p>
            </div>
          )}

          {/* Features */}
          <div>
            <p className="text-sm font-semibold text-gray-800 mb-3">
              Features
            </p>

            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full" />

                Secure checkout
              </li>

              <li className="flex items-center gap-2 text-sm text-gray-600">
                <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full" />

                Persistent shopping cart
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}