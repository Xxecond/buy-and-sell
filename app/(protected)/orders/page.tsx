"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Package,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { getMyOrders } from "@/features/order/services/order";
import { getImageUrl } from "@/lib/imageUrl";
import { Order } from "@/features/order/type";

const getStatusDetails = (status: string) => {
  switch (status.toUpperCase()) {
    case "PENDING":
      return {
        label: "Pending",
        icon: Clock,
        className: "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
      };

    case "PROCESSING":
      return {
        label: "Processing",
        icon: Package,
        className: "bg-blue-50 text-blue-700 ring-1 ring-blue-100",
      };

    case "SHIPPED":
      return {
        label: "Shipped",
        icon: Truck,
        className: "bg-purple-50 text-purple-700 ring-1 ring-purple-100",
      };

    case "DELIVERED":
      return {
        label: "Delivered",
        icon: CheckCircle2,
        className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
      };

    case "CANCELLED":
      return {
        label: "Cancelled",
        icon: XCircle,
        className: "bg-red-50 text-red-700 ring-1 ring-red-100",
      };

    default:
      return {
        label: status,
        icon: Clock,
        className: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
      };
  }
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setError("");

        const data = await getMyOrders();
        setOrders(data);
      } catch (err: unknown) {
        console.error("Failed to load orders:", err);

        const error = err as {
          response?: {
            data?: {
              message?: string;
              error?: string;
            };
          };
        };

        setError(
          error.response?.data?.message ??
            error.response?.data?.error ??
            "We couldn't load your orders.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        {/* Page Header */}
        <div className="mb-8 sm:mb-10">
          <Link
            href="/dashboard"
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Shopping activity
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                My Orders
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
                View your purchases, check their status, and track your orders
                from one place.
              </p>
            </div>

            <Button
              asChild
              className="w-full rounded-xl bg-emerald-700 px-5 py-2.5 font-semibold shadow-sm transition hover:bg-emerald-800 hover:shadow-md sm:w-fit"
            >
              <Link href="/shop/products">
                Continue Shopping
                <ShoppingBag className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Summary strip */}
        {!loading && !error && orders.length > 0 && (
          <div className="mb-6 grid grid-cols-2 gap-3 sm:mb-8 sm:grid-cols-3 sm:gap-4">
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Total Orders
              </p>
              <p className="mt-1 text-2xl font-black text-slate-900">
                {orders.length}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Items Purchased
              </p>
              <p className="mt-1 text-2xl font-black text-slate-900">
                {orders.reduce(
                  (total, order) =>
                    total +
                    order.items.reduce(
                      (itemTotal, item) => itemTotal + item.quantity,
                      0,
                    ),
                  0,
                )}
              </p>
            </div>

            <div className="col-span-2 rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50 p-4 shadow-sm sm:col-span-1 sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Total Spent
              </p>
              <p className="mt-1 text-2xl font-black text-slate-900">
                ₵
                {orders
                  .reduce(
                    (total, order) => total + Number(order.totalPrice || 0),
                    0,
                  )
                  .toLocaleString("en-GH", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
              </p>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <div className="animate-pulse p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-3">
                      <div className="h-4 w-32 rounded bg-slate-100" />
                      <div className="h-3 w-24 rounded bg-slate-100" />
                    </div>

                    <div className="h-7 w-24 rounded-full bg-slate-100" />
                  </div>

                  <div className="my-5 h-px bg-slate-100" />

                  <div className="space-y-4">
                    {Array.from({ length: 2 }).map((_, itemIndex) => (
                      <div key={itemIndex} className="flex items-center gap-4">
                        <div className="h-16 w-16 shrink-0 rounded-xl bg-slate-100" />

                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-2/3 rounded bg-slate-100" />
                          <div className="h-3 w-1/3 rounded bg-slate-100" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
              <XCircle className="h-8 w-8 text-red-500" />
            </div>

            <h2 className="mt-5 text-lg font-bold text-slate-900">
              Unable to load orders
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {error}
            </p>

            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              className="mt-6 rounded-xl border-slate-200 px-5"
            >
              Try Again
            </Button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && orders.length === 0 && (
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm sm:px-10 sm:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50">
              <ShoppingBag className="h-8 w-8 text-emerald-700" />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Your orders
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900">
              No orders yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              You haven&apos;t placed an order yet. Explore our products and
              find something you like.
            </p>

            <Button
              asChild
              className="mt-7 rounded-xl bg-emerald-700 px-6 py-2.5 font-semibold shadow-sm hover:bg-emerald-800"
            >
              <Link href="/shop/products">
                Start Shopping
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        )}

        {/* Orders */}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-5">
            {orders.map((order) => {
              const status = getStatusDetails(order.status);
              const StatusIcon = status.icon;

              const itemCount = order.items.reduce(
                (total, item) => total + item.quantity,
                0,
              );

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Order Header */}
                  <div className="border-b border-slate-100 bg-gradient-to-r from-white to-slate-50/70 p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="text-base font-black text-slate-900 sm:text-lg">
                            Order #{order.id}
                          </h2>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${status.className}`}
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            {status.label}
                          </span>
                        </div>

                        <p className="mt-1.5 text-xs text-slate-400">
                          Placed{" "}
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-GH",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-xs font-medium text-slate-400">
                          Order total
                        </p>

                        <p className="mt-0.5 text-xl font-black text-slate-900">
                          ₵
                          {Number(order.totalPrice).toLocaleString("en-GH", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Products */}
                  <div className="p-5 sm:p-6">
                    <div className="space-y-4">
                      {order.items.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 sm:gap-4"
                        >
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-100 sm:h-[72px] sm:w-[72px]">
                            {item.product?.imageUrl ? (
                              <img
                                src={getImageUrl(item.product.imageUrl)}
                                alt={item.product.title}
                                className="h-full w-full object-cover transition duration-300 hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <Package className="h-6 w-6 text-slate-300" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-slate-800">
                              {item.product?.title ??
                                `Product #${item.productId}`}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              Quantity: {item.quantity}
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-black text-slate-800">
                            ₵
                            {Number(item.price).toLocaleString("en-GH", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </p>
                        </div>
                      ))}
                    </div>

                    {order.items.length > 3 && (
                      <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3">
                        <p className="text-xs font-semibold text-slate-500">
                          + {order.items.length - 3} more{" "}
                          {order.items.length - 3 === 1 ? "item" : "items"} in
                          this order
                        </p>
                      </div>
                    )}

                    {/* Order Footer */}
                    <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold text-slate-500">
                          {itemCount} {itemCount === 1 ? "item" : "items"} in
                          this order
                        </p>

                        <p className="mt-0.5 text-[11px] text-slate-400">
                          View order details and tracking
                        </p>
                      </div>

                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="w-full rounded-xl border-slate-200 font-semibold transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 sm:w-fit"
                      >
                        <Link href={`/orders/${order.id}`}>
                          View Order
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
