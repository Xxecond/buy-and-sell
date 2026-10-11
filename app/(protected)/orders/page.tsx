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
  Receipt,
  Wallet,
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

const formatCurrency = (amount: number | string) =>
  `₵${Number(amount || 0).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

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

        const apiError = err as {
          response?: {
            data?: {
              message?: string;
              error?: string;
            };
          };
        };

        setError(
          apiError.response?.data?.message ??
            apiError.response?.data?.error ??
            "We couldn't load your orders.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const totalItems = orders.reduce(
    (total, order) =>
      total +
      order.items.reduce(
        (itemTotal, item) => itemTotal + item.quantity,
        0,
      ),
    0,
  );

  const totalSpent = orders.reduce(
    (total, order) => total + Number(order.totalPrice || 0),
    0,
  );

  const activeOrders = orders.filter((order) =>
    ["PENDING", "PROCESSING", "SHIPPED"].includes(
      order.status.toUpperCase(),
    ),
  ).length;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {/* Header — Matches Seller Dashboard */}
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-100/60 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              {/* Breadcrumb */}
              <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
                <Link
                  href="/dashboard"
                  className="font-medium text-slate-500 transition hover:text-emerald-700"
                >
                  My Account
                </Link>

                <span className="text-slate-300">/</span>

                <span className="font-semibold text-slate-700">
                  My Orders
                </span>
              </div>

              {/* Title and Icon */}
              <div className="flex items-center gap-3">
                <div className="hidden h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 sm:flex">
                  <ShoppingBag
                    size={23}
                    className="text-emerald-700"
                  />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                    Shopping Activity
                  </p>

                  <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                    My Orders
                  </h1>
                </div>
              </div>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Keep track of your purchases, check order statuses, and follow
                your deliveries from one place.
              </p>
            </div>

            <Link
              href="/shop/products"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
            >
              <ShoppingBag size={17} />
              Continue Shopping
            </Link>
          </div>
        </section>

        {/* Summary Cards */}
        {!loading && !error && orders.length > 0 && (
          <section className="mb-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 sm:h-11 sm:w-11">
                <Receipt size={20} className="text-emerald-700" />
              </div>

              <p className="mt-4 text-xl font-black text-slate-900 sm:text-2xl">
                {orders.length}
              </p>

              <p className="mt-1 text-xs font-semibold text-slate-800 sm:text-sm">
                Total Orders
              </p>

              <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
                All your purchases
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 sm:h-11 sm:w-11">
                <Package size={20} className="text-blue-700" />
              </div>

              <p className="mt-4 text-xl font-black text-slate-900 sm:text-2xl">
                {totalItems}
              </p>

              <p className="mt-1 text-xs font-semibold text-slate-800 sm:text-sm">
                Items Purchased
              </p>

              <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
                Across all orders
              </p>
            </div>

            <div className="col-span-2 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 lg:col-span-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 sm:h-11 sm:w-11">
                <Wallet size={20} className="text-amber-700" />
              </div>

              <p className="mt-4 text-xl font-black text-slate-900 sm:text-2xl">
                {formatCurrency(totalSpent)}
              </p>

              <p className="mt-1 text-xs font-semibold text-slate-800 sm:text-sm">
                Total Spent
              </p>

              <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
                Total value of your orders
              </p>
            </div>
          </section>
        )}

        {/* Active Orders Notice */}
        {!loading && !error && activeOrders > 0 && (
          <section className="mb-8 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 sm:items-center">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
              <Truck size={21} className="text-emerald-700" />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-900">
                {activeOrders}{" "}
                {activeOrders === 1 ? "order is" : "orders are"} in progress
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-600 sm:text-sm">
                View your order details to check the latest status and delivery
                information.
              </p>
            </div>
          </section>
        )}

        {/* Order History Section */}
        {!loading && !error && orders.length > 0 && (
          <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                    Order History
                  </h2>

                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                    {orders.length}
                  </span>
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  View your purchases and their current status.
                </p>
              </div>

              <span className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-slate-500">
                <Package size={15} className="text-emerald-700" />
                {totalItems} {totalItems === 1 ? "item" : "items"} purchased
              </span>
            </div>

            {/* Loading */}
            {loading && (
              <div className="space-y-4 p-4 sm:p-6">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="animate-pulse rounded-2xl border border-slate-100 p-5"
                  >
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
                        <div
                          key={itemIndex}
                          className="flex items-center gap-4"
                        >
                          <div className="h-16 w-16 rounded-xl bg-slate-100" />

                          <div className="flex-1 space-y-2">
                            <div className="h-4 w-2/3 rounded bg-slate-100" />
                            <div className="h-3 w-1/3 rounded bg-slate-100" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="px-6 py-12 text-center sm:px-10">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
                  <XCircle size={27} className="text-red-500" />
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  Unable to load orders
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  {error}
                </p>

                <Button
                  onClick={() => window.location.reload()}
                  variant="outline"
                  className="mt-6 rounded-xl border-slate-200 font-semibold hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  Try Again
                </Button>
              </div>
            )}

            {/* Empty */}
            {!loading && !error && orders.length === 0 && (
              <div className="px-6 py-14 text-center sm:px-10 sm:py-16">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
                  <ShoppingBag size={28} className="text-emerald-700" />
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  No orders yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  You haven&apos;t placed an order yet. Explore our products
                  and find something you love.
                </p>

                <Link
                  href="/shop/products"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
                >
                  Explore Products
                  <ArrowRight size={17} />
                </Link>
              </div>
            )}
          </section>
        )}

        {/* Orders List */}
        {!loading && !error && orders.length > 0 && (
          <div className="mt-4 space-y-4">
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
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* Order Header */}
                  <div className="border-b border-slate-100 bg-slate-50/60 px-4 py-5 sm:px-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                            Order #{order.id}
                          </h3>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${status.className}`}
                          >
                            <StatusIcon size={14} />
                            {status.label}
                          </span>
                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                          Placed on {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:block sm:text-right">
                        <p className="text-xs font-medium text-slate-500">
                          Order Total
                        </p>

                        <p className="mt-1 text-lg font-black text-slate-900">
                          {formatCurrency(order.totalPrice)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Products */}
                  <div className="p-4 sm:p-6">
                    <div className="space-y-4">
                      {order.items.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 sm:gap-4"
                        >
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50 sm:h-[72px] sm:w-[72px]">
                            {item.product?.imageUrl ? (
                              <img
                                src={getImageUrl(item.product.imageUrl)}
                                alt={item.product.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package
                                size={24}
                                className="text-slate-300"
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-slate-800">
                              {item.product?.title ??
                                `Product #${item.productId}`}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Quantity: {item.quantity}
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-bold text-slate-800">
                            {formatCurrency(item.price)}
                          </p>
                        </div>
                      ))}
                    </div>

                    {order.items.length > 3 && (
                      <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                        <p className="text-xs font-semibold text-slate-600">
                          +{order.items.length - 3} more{" "}
                          {order.items.length - 3 === 1 ? "item" : "items"} in
                          this order
                        </p>
                      </div>
                    )}

                    {/* Order Footer */}
                    <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-700">
                          {itemCount} {itemCount === 1 ? "item" : "items"} in
                          this order
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Order #{order.id} · {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="w-full rounded-xl border-slate-200 font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 sm:w-fit"
                      >
                        <Link href={`/orders/${order.id}`}>
                          View Order Details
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