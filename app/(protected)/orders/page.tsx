"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  Receipt,
  ShoppingBag,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { useOrders } from "@/features/order/hooks/useOrders";
import type { Order } from "@/features/order/type";
import { getImageUrl } from "@/lib/imageUrl";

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
  const {
    data: orders = [],
    isLoading: loading,
    error,
  } = useOrders();

  const ordersList = orders as Order[];
  const errorMessage = error
    ? (error as Error)?.message || "We couldn't load your orders."
    : "";

  const totalItems = ordersList.reduce(
    (total, order) =>
      total +
      order.items.reduce((itemTotal, item) => itemTotal + item.quantity, 0),
    0,
  );

  const totalSpent = ordersList.reduce(
    (total, order) => total + Number(order.totalPrice || 0),
    0,
  );

  const activeOrders = ordersList.filter((order) =>
    ["PENDING", "PROCESSING", "SHIPPED"].includes(
      order.status.toUpperCase(),
    ),
  ).length;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-100/60 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
                <Link
                  href="/dashboard"
                  className="font-medium text-slate-500 transition hover:text-emerald-700"
                >
                  My Account
                </Link>

                <span className="text-slate-300">/</span>

                <span className="font-semibold text-slate-700">My Orders</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 sm:flex">
                  <ShoppingBag size={23} className="text-emerald-700" />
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

        {!loading && !errorMessage && ordersList.length > 0 && (
          <section className="mb-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 sm:h-11 sm:w-11">
                <Receipt size={20} className="text-emerald-700" />
              </div>

              <p className="mt-4 text-xl font-black text-slate-900 sm:text-2xl">
                {ordersList.length}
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
                Items Ordered
              </p>

              <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
                Across all orders
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 lg:col-span-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 sm:h-11 sm:w-11">
                <Wallet size={20} className="text-violet-700" />
              </div>

              <p className="mt-4 text-xl font-black text-slate-900 sm:text-2xl">
                {formatCurrency(totalSpent)}
              </p>

              <p className="mt-1 text-xs font-semibold text-slate-800 sm:text-sm">
                Total Spent
              </p>

              <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
                {activeOrders} active orders
              </p>
            </div>
          </section>
        )}

        {errorMessage ? (
          <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
            {errorMessage}
          </div>
        ) : null}

        {loading ? (
          <section className="space-y-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
                <div className="mt-4 h-20 animate-pulse rounded-xl bg-slate-100" />
              </div>
            ))}
          </section>
        ) : null}

        {!loading && !errorMessage && ordersList.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
            <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              No orders yet
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Start shopping to see your purchases here.
            </p>
            <Link
              href="/shop/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Browse products
              <ArrowRight size={16} />
            </Link>
          </section>
        ) : null}

        {!loading && !errorMessage && ordersList.length > 0 ? (
          <section className="space-y-5">
            {ordersList.map((order) => {
              const statusDetails = getStatusDetails(order.status);
              const StatusIcon = statusDetails.icon;

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="border-b border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="text-sm font-bold text-slate-800">
                            Order #{order.id}
                          </p>
                          <span className="rounded-full bg-slate-200 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                            {order.paymentStatus}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusDetails.className}`}
                          >
                            <StatusIcon size={12} />
                            {statusDetails.label}
                          </span>
                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                          Placed on {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="text-left lg:text-right">
                          <p className="text-xs text-slate-500">Total</p>
                          <p className="text-lg font-black text-slate-900">
                            {formatCurrency(order.totalPrice)}
                          </p>
                        </div>

                        <Link
                          href={`/orders/${order.id}`}
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-700"
                        >
                          View details
                          <ArrowRight size={15} />
                        </Link>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6">
                    <div className="space-y-4">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center"
                        >
                          <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-slate-200 bg-white">
                            <Image
                              src={getImageUrl(item.product.imageUrl)}
                              alt={item.product.title}
                              fill
                              className="object-cover"
                              sizes="80px"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-slate-900">
                              {item.product.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              Qty: {item.quantity} • {formatCurrency(item.price)} each
                            </p>
                          </div>

                          <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                            <span className="text-xs text-slate-500">Item total</span>
                            <p className="text-sm font-bold text-slate-900">
                              {formatCurrency(
                                Number(item.price || 0) * Number(item.quantity || 0),
                              )}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        ) : null}
      </div>
    </main>
  );
}