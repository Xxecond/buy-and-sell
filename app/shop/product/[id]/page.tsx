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
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { CartItem } from "@/contexts/cart/type";
import { getProductById } from "@/features/product/services/prod";

// Mock product data - in real app, fetch by ID

export default function ProductDetailPage() {
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("White");
  const [quantity, setQuantity] = useState(1);
  const [liked, setLiked] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();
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

  // Load cart from localStorage
  const getCart = (): CartItem[] => {
    if (typeof window !== "undefined") {
      const cart = localStorage.getItem("cart");
      return cart ? JSON.parse(cart) : [];
    }
    return [];
  };

  const saveCart = (cart: CartItem[]) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("cart", JSON.stringify(cart));
    }
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert("Please select a size");
      return;
    }

    const cartItem = {
      id: product.id,
      name: product.title,
      price: Number(product.price),
      size: selectedSize,
      color: selectedColor,
      quantity: quantity,
      image: product.imageUrl,
    };

    const cart = getCart();
    const existingItemIndex = cart.findIndex(
      (item: CartItem) =>
        item.id === product.id &&
        item.size === selectedSize &&
        item.color === selectedColor,
    );

    if (existingItemIndex > -1) {
      cart[existingItemIndex].quantity += quantity;
    } else {
      cart.push(cartItem);
    }

    saveCart(cart);
    setAddedToCart(true);

    // Reset after 2 seconds
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    if (!selectedSize) {
      alert("Please select a size");
      return;
    }

    handleAddToCart();

    if (!user) {
      router.push("/auth/login?redirect=/checkout");

      return;
    }

    router.push("/checkout");
  };

  if (loading) {
    return <div className="p-10 text-center">Loading product...</div>;
  }

  if (!product) {
    return <div className="p-10 text-center">Product not found.</div>;
  }

  return (
    <div className="px-4 lg:px-20 py-6">
      {/* Back button */}
      <Link
        href="/products"
        className="flex items-center gap-2 text-gray-600 hover:text-emerald-700 transition mb-6"
      >
        <ArrowLeft size={20} />
        <span className="text-sm">Back to Products</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Images */}
        <div>
          <div className="relative bg-gray-100 rounded-2xl h-96 lg:h-[500px] flex items-center justify-center mb-4">
            <span className="text-8xl lg:text-9xl">
              {product.images[currentImage]}
            </span>
            <button
              onClick={() => setLiked(!liked)}
              className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm"
            >
              <Heart
                size={20}
                className={
                  liked ? "fill-red-500 text-red-500" : "text-gray-400"
                }
              />
            </button>
          </div>
          <div className="flex gap-2">
            {product.images.map(() => (
              <button
              
              
                className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center text-2xl
              ring-2 ring-emerald-700" 
              
              >
              
              </button>
            ))}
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
                <Star size={16} className="fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium"></span>
              </div>
              <span className="text-sm text-gray-500">
                
              </span>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              ₦{Number(product.price).toLocaleString()}
            </p>
          </div>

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
              {product.colors.map(() => (
                <button
             
             
                  className="px-4 py-2 border rounded-xl text-sm font-medium transition 
             
                       border-emerald-700 bg-emerald-50 text-emerald-700"
                      
            
                >
                  {}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selection */}
          <div className="mb-6">
            <p className="text-sm font-semibold text-gray-800 mb-2">
              Size: {selectedSize || "Select size"}
            </p>
            <div className="grid grid-cols-6 gap-2">
              {product.sizes.map(() => (
                <button
                  className="py-2 border rounded-xl text-sm font-medium transition
                       border-gray-200 hover:border-gray-300"

                >
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mb-6">
            <p className="text-sm font-semibold text-gray-800 mb-2">Quantity</p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50"
              >
                <Minus size={16} />
              </button>
              <span className="text-lg font-semibold w-8 text-center">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50"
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
              disabled={addedToCart}
            >
              <ShoppingCart size={18} className="mr-2" />
              {addedToCart ? "Added!" : "Add to Cart"}
            </Button>
            <Button onClick={handleBuyNow} size="lg" className="flex-1">
              {user ? "Buy Now" : "Buy Now (Login Required)"}
            </Button>
          </div>

          {/* Guest notice */}
          {!user && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-emerald-700">
                <strong>Guest Shopping:</strong> Items added to cart are saved
                locally.
                <Link href="/auth/login" className="underline font-medium">
                  {" "}
                  Login
                </Link>{" "}
                to checkout and save your cart permanently.
              </p>
            </div>
          )}

          {/* Features */}
          <div>
            <p className="text-sm font-semibold text-gray-800 mb-3">Features</p>
            <ul className="space-y-2">
              
                <li
                  className="flex items-center gap-2 text-sm text-gray-600"
                >
                  <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full"></span>
              
                </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
