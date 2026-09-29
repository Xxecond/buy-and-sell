"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";

import { useCart } from "@/contexts/cart/cartContext";

export default function CartPage() {
  const {
    items,
    loading,
    updateItem,
    removeItem,
    clear,
  } = useCart();

  const [actionLoading, setActionLoading] = useState<number | null>(
    null,
  );

  const [clearing, setClearing] = useState(false);

  // =========================
  // SUBTOTAL
  // =========================

  const subtotal = items.reduce(
    (total, item) =>
      total +
      Number(item.product.price) * item.quantity,
    0,
  );

  // =========================
  // SHIPPING
  // =========================

  const shipping = subtotal >= 200 ? 0 : 20;

  // =========================
  // TOTAL
  // =========================

  const total = subtotal + shipping;

  // =========================
  // UPDATE QUANTITY
  // =========================

  const handleUpdateQuantity = async (
    itemId: number,
    quantity: number,
  ) => {
    if (quantity < 1) return;

    try {
      setActionLoading(itemId);

      await updateItem(itemId, quantity);
    } catch (error) {
      console.error(
        "Failed to update cart item:",
        error,
      );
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
      console.error(
        "Failed to remove cart item:",
        error,
      );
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
      console.error(
        "Failed to clear cart:",
        error,
      );
    } finally {
      setClearing(false);
    }
  };

  // =========================
  // INITIAL LOADING
  // =========================

  if (loading && items.length === 0) {
    return (
      <main className="min-h-screen px-6 py-10">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-semibold">
            Your Cart
          </h1>

          <div className="mt-10 flex items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />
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
      <main className="min-h-screen px-6 py-10">
        <div className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center">
          <div className="text-center">
            <ShoppingBag className="mx-auto h-16 w-16 text-gray-300" />

            <h1 className="mt-6 text-3xl font-semibold">
              Your cart is empty
            </h1>

            <p className="mt-3 text-gray-500">
              Add some products to your cart and they
              will appear here.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-block rounded-lg bg-black px-6 py-3 text-white transition hover:bg-gray-800"
            >
              Continue Shopping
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
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-6xl">
        {/* HEADER */}

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">
              Your Cart
            </h1>

            <p className="mt-1 text-gray-500">
              {items.length}{" "}
              {items.length === 1 ? "item" : "items"} in
              your cart
            </p>
          </div>

          <button
            onClick={handleClear}
            disabled={clearing}
            className="text-sm text-red-500 transition hover:text-red-700 disabled:opacity-50"
          >
            {clearing
              ? "Clearing..."
              : "Clear Cart"}
          </button>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* CART ITEMS */}

          <div className="space-y-4">
            {items.map((item) => {
              const product = item.product;

              const itemTotal =
                Number(product.price) *
                item.quantity;

              const isLoading =
                actionLoading === item.id;

              return (
                <div
                  key={item.id}
                  className="rounded-xl border bg-white p-4"
                >
                  <div className="flex gap-4">
                    {/* PRODUCT IMAGE */}

                    <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        className="object-cover"
                        sizes="112px"
                      />
                    </div>

                    {/* PRODUCT INFO */}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link
                            href={`/products/${product.id}`}
                            className="font-medium hover:underline"
                          >
                            {product.title}
                          </Link>

                          <p className="mt-1 text-sm text-gray-500">
                            GH₵{" "}
                            {Number(
                              product.price,
                            ).toFixed(2)}
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            handleRemove(item.id)
                          }
                          disabled={isLoading}
                          className="text-gray-400 transition hover:text-red-500 disabled:opacity-50"
                          aria-label={`Remove ${product.title}`}
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>

                      {/* QUANTITY + ITEM TOTAL */}

                      <div className="mt-6 flex items-center justify-between">
                        <div className="flex items-center rounded-lg border">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                item.id,
                                item.quantity - 1,
                              )
                            }
                            disabled={
                              isLoading ||
                              item.quantity <= 1
                            }
                            className="p-2 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" />
                          </button>

                          <span className="min-w-10 text-center text-sm">
                            {isLoading
                              ? "..."
                              : item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                item.id,
                                item.quantity + 1,
                              )
                            }
                            disabled={
                              isLoading ||
                              item.quantity >=
                                product.stock
                            }
                            className="p-2 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <p className="font-semibold">
                          GH₵{" "}
                          {itemTotal.toFixed(2)}
                        </p>
                      </div>

                      {/* STOCK MESSAGE */}

                      {product.stock > 0 &&
                        item.quantity >=
                          product.stock && (
                          <p className="mt-2 text-xs text-orange-500">
                            Maximum available stock
                            reached.
                          </p>
                        )}

                      {!product.available && (
                        <p className="mt-2 text-xs text-red-500">
                          This product is currently
                          unavailable.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ORDER SUMMARY */}

          <div className="h-fit rounded-xl border bg-white p-6">
            <h2 className="text-xl font-semibold">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>

                <span>
                  GH₵ {subtotal.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>

                <span>
                  {shipping === 0
                    ? "Free"
                    : `GH₵ ${shipping.toFixed(2)}`}
                </span>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>

                  <span>
                    GH₵ {total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {subtotal < 200 && (
              <p className="mt-4 text-sm text-gray-500">
                Add GH₵{" "}
                {(200 - subtotal).toFixed(2)} more
                to qualify for free shipping.
              </p>
            )}

            <Link
              href="/shop/checkout"
              className="mt-6 block rounded-lg bg-black px-6 py-3 text-center font-medium text-white transition hover:bg-gray-800"
            >
              Proceed to Checkout
            </Link>

            <Link
              href="/products"
              className="mt-3 block text-center text-sm text-gray-500 hover:text-black"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}