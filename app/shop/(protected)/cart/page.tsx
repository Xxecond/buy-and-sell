"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
  Package,
  ShoppingCart,
  ChevronRight,
} from "lucide-react";

import { getImageUrl } from "@/lib/imageUrl";
import { useCart } from "@/contexts/cart/cartContext";
import { Button } from "@/components/ui/button";

export default function CartPage() {
  const { items, loading, updateItem, removeItem, clear } = useCart();

  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [clearing, setClearing] = useState(false);

  // PRICE CALCULATIONS
  const subtotal = items.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0,
  );

  const shipping = subtotal >= 200 ? 0 : 20;
  const total = subtotal + shipping;

  const cartCount = items.reduce((count, item) => count + item.quantity, 0);

  const hasUnavailableItems = items.some(
    (item) => !item.product.available || item.product.stock <= 0,
  );

  const remainingForFreeShipping = Math.max(0, 200 - subtotal);

  const shippingProgress = Math.min((subtotal / 200) * 100, 100);

  const formatPrice = (price: number) =>
    `GH₵ ${price.toLocaleString("en-GH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  // UPDATE QUANTITY
  const handleUpdateQuantity = async (itemId: number, quantity: number) => {
    if (quantity < 1) return;

    try {
      setActionLoading(itemId);
      await updateItem(itemId, quantity);
    } catch (error) {
      console.error("Failed to update cart item:", error);
    } finally {
      setActionLoading(null);
    }
  };

  // REMOVE ITEM
  const handleRemove = async (itemId: number) => {
    try {
      setActionLoading(itemId);
      await removeItem(itemId);
    } catch (error) {
      console.error("Failed to remove cart item:", error);
    } finally {
      setActionLoading(null);
    }
  };

  // CLEAR CART
  const handleClear = async () => {
    try {
      setClearing(true);
      await clear();
    } catch (error) {
      console.error("Failed to clear cart:", error);
    } finally {
      setClearing(false);
    }
  };

  // LOADING STATE
  if (loading && items.length === 0) {
    return (
      <main className="min-h-screen bg-slate-50 pb-16">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 h-5 w-40 animate-pulse rounded bg-slate-200" />

          <div className="mb-8 h-40 animate-pulse rounded-3xl bg-slate-200" />

          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-5">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="flex gap-4 rounded-3xl border border-slate-100 bg-white p-5"
                >
                  <div className="h-24 w-24 shrink-0 animate-pulse rounded-2xl bg-slate-100" />

                  <div className="flex-1 space-y-3 pt-2">
                    <div className="h-4 w-40 max-w-full animate-pulse rounded bg-slate-100" />
                    <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                    <div className="h-8 w-28 animate-pulse rounded-lg bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>

            <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
          </div>
        </div>
      </main>
    );
  }

  // EMPTY CART
  if (items.length === 0) {
    return (
      <main className="min-h-[75vh] bg-slate-50 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex items-center gap-2 text-sm"
          >
            <Link
              href="/shop/products"
              className="text-slate-500 transition hover:text-emerald-700"
            >
              Shop
            </Link>

            <ChevronRight className="h-4 w-4 text-slate-300" />

            <span className="font-semibold text-emerald-700">Cart</span>
          </nav>

          <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-6 py-8 shadow-sm sm:px-10 sm:py-10">
            <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-emerald-100/60 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
                  Your Shopping Bag
                </p>

                <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Shopping Cart
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                  Review your items and get everything ready for checkout.
                </p>

                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-3 py-1.5 text-sm font-semibold text-emerald-800">
                  <ShoppingCart size={15} />
                  Your cart is currently empty
                </div>
              </div>

              <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/80 shadow-sm sm:flex">
                <ShoppingBag size={30} className="text-emerald-700" />
              </div>
            </div>
          </section>

          <div className="flex min-h-[35vh] items-center justify-center">
            <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white px-6 py-12 text-center shadow-sm sm:px-10">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-50">
                <ShoppingBag size={36} className="text-emerald-700" />
              </div>

              <h2 className="mt-6 text-2xl font-black tracking-tight text-slate-900">
                Your cart is empty
              </h2>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
                Looks like you haven&apos;t added anything yet. Explore our
                collection and find something you love.
              </p>

              <Link href="/shop/products" className="mt-7 block">
                <Button variant="special" size="lg" className="w-full">
                  Start Shopping
                  <ArrowRight size={17} className="ml-2" />
                </Button>
              </Link>

              <Link
                href="/shop/products"
                className="mt-4 inline-block text-sm font-medium text-slate-500 transition hover:text-emerald-700"
              >
                Explore our products
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // CART PAGE
  return (
    <main className="min-h-screen bg-slate-50 pb-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* BREADCRUMB */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-sm"
        >
          <Link
            href="/shop/products"
            className="text-slate-500 transition hover:text-emerald-700"
          >
            Shop
          </Link>

          <ChevronRight className="h-4 w-4 text-slate-300" />

          <span className="font-semibold text-emerald-700">Cart</span>
        </nav>

        {/* PAGE HEADER — CHECKOUT STRUCTURE, CART COLORS */}
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-6 py-8 shadow-sm sm:px-10 sm:py-10">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-emerald-100/60 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-teal-100/50 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
                Your Shopping Bag
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Shopping Cart
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                Review your items, check your quantities, and get everything
                ready for checkout.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start rounded-2xl border border-emerald-100 bg-white/80 px-4 py-3 shadow-sm sm:self-auto">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
                <ShoppingBag className="h-5 w-5 text-emerald-700" />
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">Your cart</p>

                <p className="mt-0.5 text-lg font-bold text-slate-900">
                  {cartCount} {cartCount === 1 ? "item" : "items"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* MAIN LAYOUT */}
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          {/* LEFT COLUMN — CART ITEMS */}
          <div className="space-y-6">
            <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                    Cart items
                  </h2>

                  <p className="mt-1 text-sm leading-5 text-slate-500">
                    Check your selection before placing your order.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleClear}
                  disabled={clearing || actionLoading !== null}
                  className="self-start rounded-lg px-3 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 sm:self-center"
                >
                  {clearing ? "Clearing..." : "Clear cart"}
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {items.map((item) => {
                  const product = item.product;
                  const itemTotal = Number(product.price) * item.quantity;
                  const isLoading = actionLoading === item.id;
                  const isUnavailable = !product.available;
                  const isOutOfStock = product.stock <= 0;

                  const reachedStockLimit =
                    product.stock > 0 && item.quantity >= product.stock;

                  return (
                    <article
                      key={item.id}
                      className="py-5 first:pt-0 last:pb-0"
                    >
                      <div className="flex gap-4 sm:gap-5">
                        {/* PRODUCT IMAGE */}
                        <Link
                          href={`/products/${product.id}`}
                          className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-slate-100 sm:h-28 sm:w-28"
                        >
                          <Image
                            src={getImageUrl(product.imageUrl)}
                            alt={product.title}
                            fill
                            sizes="(max-width: 640px) 96px, 112px"
                            className="object-cover transition duration-300 hover:scale-105"
                          />
                        </Link>

                        {/* PRODUCT DETAILS */}
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                href={`/products/${product.id}`}
                                className="line-clamp-2 text-sm font-bold leading-5 text-slate-900 transition hover:text-emerald-700 sm:text-base"
                              >
                                {product.title}
                              </Link>

                              <p className="mt-2 text-xs text-slate-500 sm:text-sm">
                                Unit price
                              </p>

                              <p className="mt-0.5 font-semibold text-emerald-800">
                                {formatPrice(Number(product.price))}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => void handleRemove(item.id)}
                              disabled={isLoading || clearing}
                              aria-label={`Remove ${product.title} from cart`}
                              title="Remove item"
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>

                          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                            {/* QUANTITY */}
                            <div>
                              <p className="mb-2 text-xs font-medium text-slate-500">
                                Quantity
                              </p>

                              <div className="inline-flex h-9 items-center rounded-xl border border-slate-200 bg-white">
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleUpdateQuantity(
                                      item.id,
                                      item.quantity - 1,
                                    )
                                  }
                                  disabled={
                                    isLoading || clearing || item.quantity <= 1
                                  }
                                  aria-label="Decrease quantity"
                                  className="flex h-full w-9 items-center justify-center rounded-l-xl text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Minus size={14} />
                                </button>

                                <span className="min-w-8 text-center text-sm font-semibold text-slate-800">
                                  {isLoading ? "..." : item.quantity}
                                </span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleUpdateQuantity(
                                      item.id,
                                      item.quantity + 1,
                                    )
                                  }
                                  disabled={
                                    isLoading ||
                                    clearing ||
                                    isUnavailable ||
                                    item.quantity >= product.stock
                                  }
                                  aria-label="Increase quantity"
                                  className="flex h-full w-9 items-center justify-center rounded-r-xl text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                            </div>

                            {/* ITEM TOTAL */}
                            <div className="text-right">
                              <p className="text-xs text-slate-500">
                                Item total
                              </p>

                              <p className="mt-1 text-base font-black text-slate-900 sm:text-lg">
                                {formatPrice(itemTotal)}
                              </p>
                            </div>
                          </div>

                          {/* STOCK AND AVAILABILITY */}
                          {isUnavailable && (
                            <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                              This product is currently unavailable.
                            </p>
                          )}

                          {!isUnavailable && isOutOfStock && (
                            <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                              This product is out of stock.
                            </p>
                          )}

                          {!isUnavailable &&
                            !isOutOfStock &&
                            reachedStockLimit && (
                              <p className="mt-3 text-xs font-medium text-amber-600">
                                Maximum available stock reached.
                              </p>
                            )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* CONTINUE SHOPPING */}
              <div className="mt-6 border-t border-slate-100 pt-4">
                <Link
                  href="/shop/products"
                  className="inline-flex items-center gap-2 rounded-xl py-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
                >
                  <ArrowRight className="h-4 w-4 rotate-180" />
                  Continue shopping
                </Link>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN — ORDER SUMMARY */}
          <aside className="space-y-6 lg:sticky lg:top-6">
            <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                      Checkout
                    </p>

                    <h2 className="mt-1 text-lg font-bold text-slate-900">
                      Order summary
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      A breakdown of your purchase.
                    </p>
                  </div>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                    <ShoppingBag className="h-5 w-5 text-emerald-700" />
                  </div>
                </div>
              </div>

              <div className="space-y-4 px-5 py-6 sm:px-6">
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">
                    Subtotal ({cartCount} {cartCount === 1 ? "item" : "items"})
                  </span>

                  <span className="font-semibold text-slate-900">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Truck className="h-4 w-4" />
                    Delivery fee
                  </span>

                  <span
                    className={`font-semibold ${
                      shipping === 0 ? "text-emerald-700" : "text-slate-900"
                    }`}
                  >
                    {shipping === 0 ? "FREE" : formatPrice(shipping)}
                  </span>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold text-slate-900">Total</span>

                    <span className="text-2xl font-bold tracking-tight text-slate-900">
                      {formatPrice(total)}
                    </span>
                  </div>

                  <p className="mt-2 text-right text-xs text-slate-400">
                    Delivery charges included.
                  </p>
                </div>
              </div>

              {/* FREE SHIPPING PROGRESS */}
              <div className="mx-5 mb-5 rounded-2xl bg-emerald-50 p-4 sm:mx-6">
                {shipping === 0 ? (
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white">
                      <Truck className="h-4 w-4 text-emerald-700" />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-emerald-900">
                        You&apos;ve unlocked free delivery!
                      </p>

                      <p className="mt-1 text-xs leading-5 text-emerald-800/80">
                        Your order qualifies for free shipping.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm font-semibold leading-5 text-emerald-900">
                      Spend {formatPrice(remainingForFreeShipping)} more for
                      free delivery.
                    </p>

                    <div
                      className="mt-3 h-2 overflow-hidden rounded-full bg-emerald-200"
                      role="progressbar"
                      aria-label="Progress toward free delivery"
                      aria-valuenow={Math.round(shippingProgress)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full rounded-full bg-emerald-700 transition-all duration-300"
                        style={{ width: `${shippingProgress}%` }}
                      />
                    </div>

                    <p className="mt-2 text-xs text-emerald-800/80">
                      Free delivery on orders of GH₵ 200 or more.
                    </p>
                  </>
                )}
              </div>

              {/* CHECKOUT BUTTON */}
              <div className="px-5 pb-6 sm:px-6">
                <Link
                  href="/shop/checkout"
                  className="block"
                  aria-disabled={hasUnavailableItems}
                  onClick={(event) => {
                    if (hasUnavailableItems) {
                      event.preventDefault();
                    }
                  }}
                >
                  <Button
                    variant="special"
                    size="lg"
                    className="w-full"
                    disabled={hasUnavailableItems}
                  >
                    Proceed to checkout
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>

                {hasUnavailableItems && (
                  <p className="mt-3 text-center text-xs leading-5 text-red-500">
                    Remove unavailable or out-of-stock items to continue.
                  </p>
                )}

                <div className="mt-6 flex items-start justify-center gap-2 border-t border-slate-100 pt-5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />

                  <p className="text-center text-xs leading-5 text-slate-500">
                    Your order information is securely submitted to our
                    platform.
                  </p>
                </div>
              </div>
            </section>

            {/* DELIVERY REASSURANCE */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                  <Package className="h-5 w-5 text-emerald-700" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Delivery made simple
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Enjoy free delivery when your subtotal reaches GH₵ 200.
                    Double-check your cart before proceeding to checkout.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
