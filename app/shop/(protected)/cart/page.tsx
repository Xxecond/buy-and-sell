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
} from "lucide-react";
import { getImageUrl } from "@/lib/imageUrl";
import { useCart } from "@/contexts/cart/cartContext";
import { Button } from "@/components/ui/button";
export default function CartPage() {
  const { items, loading, updateItem, removeItem, clear } = useCart();
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [clearing, setClearing] = useState(false);
  // =========================
  // PRICE CALCULATIONS
  // =========================
  const subtotal = items.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0,
  );
  const shipping = subtotal >= 200 ? 0 : 20;
  const total = subtotal + shipping;
  const cartCount = items.reduce((count, item) => count + item.quantity, 0);
  // =========================
  // UPDATE QUANTITY
  // =========================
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
  // =========================
  // REMOVE ITEM
  // =========================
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
  // =========================
  // CLEAR CART
  // =========================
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
  // =========================
  // LOADING STATE
  // =========================
  if (loading && items.length === 0) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="h-9 w-44 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-3 h-4 w-64 max-w-full animate-pulse rounded bg-slate-200" />
          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="flex gap-4 rounded-2xl border border-slate-100 bg-white p-5"
                >
                  <div className="h-24 w-24 shrink-0 animate-pulse rounded-xl bg-slate-100" />
                  <div className="flex-1 space-y-3 pt-2">
                    <div className="h-4 w-40 max-w-full animate-pulse rounded bg-slate-100" />
                    <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                    <div className="h-8 w-28 animate-pulse rounded-lg bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
            <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
          </div>
        </div>
      </main>
    );
  }
  // =========================
  // EMPTY CART
  // =========================
  if (items.length === 0) {
    return (
      <main className="min-h-[75vh] bg-slate-50 px-4 py-10 sm:px-6">
        <div className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center">
          <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white px-6 py-12 text-center shadow-sm sm:px-10">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-50">
              <ShoppingBag size={36} className="text-emerald-700" />
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
              Your Shopping Bag
            </p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Your cart is empty
            </h1>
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
      </main>
    );
  }
  // =========================
  // CART PAGE
  // =========================
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-7xl">
        {/* BREADCRUMB */}
        <div className="mb-5 flex items-center gap-2 text-sm text-slate-500">
          <Link
            href="/shop/products"
            className="transition hover:text-emerald-700"
          >
            Shop
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-800">Shopping Cart</span>
        </div>
        {/* PAGE HEADER */}
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8 lg:p-9">
          <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-emerald-100/60 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
                Your Shopping Bag
              </p>
              <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Shopping Cart
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                Review your items and get everything ready for checkout.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-3 py-1.5 text-sm font-semibold text-emerald-800">
                <ShoppingCart size={15} />
                {cartCount} {cartCount === 1 ? "item" : "items"}
              </div>
            </div>
            <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/80 shadow-sm sm:flex">
              <ShoppingBag size={30} className="text-emerald-700" />
            </div>
          </div>
        </section>
        {/* MAIN LAYOUT */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          {/* CART ITEMS */}
          <section className="min-w-0">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  Cart Items
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Check your selection before placing your order.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClear}
                disabled={clearing || actionLoading !== null}
                className="shrink-0 rounded-lg px-2 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
              >
                {clearing ? "Clearing..." : "Clear cart"}
              </button>
            </div>
            <div className="space-y-4">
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
                    className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:border-emerald-100 hover:shadow-md sm:p-5"
                  >
                    <div className="flex gap-4 sm:gap-5">
                      {/* PRODUCT IMAGE */}
                      <Link
                        href={`/products/${product.id}`}
                        className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-32 sm:w-32"
                      >
                        <Image
                          src={getImageUrl(product.imageUrl)}
                          alt={product.title}
                          fill
                          sizes="(max-width: 640px) 96px, 128px"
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
                              GH₵ {Number(product.price).toFixed(2)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemove(item.id)}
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
                            <div className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white">
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateQuantity(
                                    item.id,
                                    item.quantity - 1,
                                  )
                                }
                                disabled={
                                  isLoading || clearing || item.quantity <= 1
                                }
                                aria-label="Decrease quantity"
                                className="flex h-full w-9 items-center justify-center rounded-l-lg text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="min-w-8 text-center text-sm font-semibold text-slate-800">
                                {isLoading ? "..." : item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateQuantity(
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
                                className="flex h-full w-9 items-center justify-center rounded-r-lg text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </div>
                          {/* ITEM TOTAL */}
                          <div className="text-right">
                            <p className="text-xs text-slate-500">Item total</p>
                            <p className="mt-1 text-base font-black text-slate-900 sm:text-lg">
                              GH₵ {itemTotal.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        {/* STOCK / AVAILABILITY */}
                        {isUnavailable && (
                          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                            This product is currently unavailable.
                          </p>
                        )}
                        {!isUnavailable && isOutOfStock && (
                          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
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
            <Link
              href="/shop/products"
              className="mt-5 inline-flex items-center gap-2 rounded-xl px-2 py-3 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
            >
              <ArrowRight size={16} className="rotate-180" />
              Continue shopping
            </Link>
          </section>
          {/* ORDER SUMMARY */}
          <aside className="lg:sticky lg:top-6">
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                    Checkout
                  </p>
                  <h2 className="mt-1 text-xl font-black text-slate-900">
                    Order Summary
                  </h2>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
                  <ShoppingBag size={21} className="text-emerald-700" />
                </div>
              </div>
              {/* SUMMARY ITEMS */}
              <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white">
                    <Package size={18} className="text-slate-500" />
                  </div>
                  <span className="text-sm text-slate-600">
                    Items ({cartCount})
                  </span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  GH₵ {subtotal.toFixed(2)}
                </span>
              </div>
              {/* PRICE BREAKDOWN */}
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-semibold text-slate-800">
                    GH₵ {subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Truck size={16} />
                    Delivery
                  </span>
                  <span
                    className={`font-semibold ${
                      shipping === 0 ? "text-emerald-700" : "text-slate-800"
                    }`}
                  >
                    {shipping === 0 ? "Free" : `GH₵ ${shipping.toFixed(2)}`}
                  </span>
                </div>
                {subtotal < 200 && (
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
                    <p className="text-xs leading-5 text-emerald-800">
                      Add{" "}
                      <span className="font-bold">
                        GH₵ {(200 - subtotal).toFixed(2)}
                      </span>{" "}
                      more to qualify for free delivery.
                    </p>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-emerald-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{
                          width: `${Math.min((subtotal / 200) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
                <div className="border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">Total</span>
                    <span className="text-xl font-black text-slate-900">
                      GH₵ {total.toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Delivery charges included.
                  </p>
                </div>
              </div>
              {/* CHECKOUT BUTTON */}
              <Link
                href="/shop/checkout"
                className="mt-6 block"
                aria-disabled={items.some(
                  (item) => !item.product.available || item.product.stock <= 0,
                )}
                onClick={(event) => {
                  const unavailableItem = items.some(
                    (item) =>
                      !item.product.available || item.product.stock <= 0,
                  );
                  if (unavailableItem) {
                    event.preventDefault();
                  }
                }}
              >
                <Button
                  variant="special"
                  size="lg"
                  className="w-full"
                  disabled={items.some(
                    (item) =>
                      !item.product.available || item.product.stock <= 0,
                  )}
                >
                  Proceed to Checkout
                  <ArrowRight size={17} className="ml-2" />
                </Button>
              </Link>
              {items.some(
                (item) => !item.product.available || item.product.stock <= 0,
              ) && (
                <p className="mt-2 text-center text-xs text-red-500">
                  Remove unavailable or out-of-stock items to continue.
                </p>
              )}
              {/* SECURITY NOTE */}
              <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4">
                <ShieldCheck
                  size={17}
                  className="mt-0.5 shrink-0 text-emerald-700"
                />
                <p className="text-xs leading-5 text-slate-500">
                  Your order information is securely submitted to our platform.
                </p>
              </div>
            </section>
            {/* DELIVERY BENEFIT */}
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                <Truck size={19} className="text-emerald-700" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Delivery made simple
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Enjoy free delivery when your subtotal reaches GH₵ 200.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
