"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  Clock3,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShoppingBag,
  User,
} from "lucide-react";

import {
  getSellerOrders,
  updateSellerOrderItemStatus,
} from "@/features/order/services/order";
import { getImageUrl } from "@/lib/imageUrl";

type OrderItemStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

type SellerOrderItem = {
  id: number;
  quantity: number;
  price: string | number;
  status: OrderItemStatus;
  product: {
    id: number;
    title: string;
    imageUrl: string;
  };
};

type SellerOrder = {
  id: number;
  recipientName: string;
  phone: string;
  address: string;
  city?: string | null;
  region?: string | null;
  createdAt: string;
  items: SellerOrderItem[];
};

const statusLabels: Record<OrderItemStatus, string> = {
  PENDING: "Pending",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const statusStyles: Record<OrderItemStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-100",
  PROCESSING: "bg-blue-50 text-blue-700 border-blue-100",
  SHIPPED: "bg-violet-50 text-violet-700 border-violet-100",
  DELIVERED: "bg-emerald-50 text-emerald-700 border-emerald-100",
  CANCELLED: "bg-red-50 text-red-700 border-red-100",
};

const getStatusDot = (status: OrderItemStatus) => {
  switch (status) {
    case "PENDING":
      return "bg-amber-500";

    case "PROCESSING":
      return "bg-blue-500";

    case "SHIPPED":
      return "bg-violet-500";

    case "DELIVERED":
      return "bg-emerald-500";

    case "CANCELLED":
      return "bg-red-500";

    default:
      return "bg-slate-400";
  }
};

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingItem, setUpdatingItem] = useState<number | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getSellerOrders();
      setOrders(data);
    } catch (error: any) {
      setError(
        error?.response?.data?.message || "Failed to load seller orders.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (
    itemId: number,
    status: OrderItemStatus,
  ) => {
    try {
      setUpdatingItem(itemId);

      await updateSellerOrderItemStatus(itemId, status);

      await fetchOrders();
    } catch (error: any) {
      alert(error?.response?.data?.message || "Failed to update order status.");
    } finally {
      setUpdatingItem(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-12">
          {/* Header skeleton */}
          <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 animate-pulse rounded-2xl bg-slate-100" />

              <div className="space-y-3">
                <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
                <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-4 w-72 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          </div>

          {/* Order skeletons */}
          <div className="space-y-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <div className="border-b border-slate-100 p-5 sm:p-6">
                  <div className="space-y-3">
                    <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
                    <div className="h-5 w-40 animate-pulse rounded bg-slate-100" />
                    <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex gap-4">
                    <div className="h-20 w-20 shrink-0 animate-pulse rounded-xl bg-slate-100" />

                    <div className="flex-1 space-y-3">
                      <div className="h-4 w-1/3 animate-pulse rounded bg-slate-100" />
                      <div className="h-3 w-1/4 animate-pulse rounded bg-slate-100" />
                      <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-12">
          <section className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50">
              <Package size={24} className="text-red-600" />
            </div>

            <h1 className="mt-5 text-xl font-bold text-slate-900">
              Something went wrong
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
              We couldn&apos;t load your seller orders. Please try again.
            </p>

            <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchOrders}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {/* Header */}
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-100/60 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link
                href="/dashboard/seller"
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
              >
                <ArrowLeft size={16} />
                Seller Dashboard
              </Link>

              <div className="flex items-start gap-4">
                <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 sm:flex">
                  <ShoppingBag size={27} className="text-emerald-700" />
                </div>

                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
                    Seller Center
                  </p>

                  <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                    Orders
                  </h1>

                  <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                    Manage orders containing your products and keep customers
                    updated on their delivery status.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex w-fit items-center gap-3 rounded-2xl border border-emerald-100 bg-white/80 px-5 py-3 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <Package size={20} className="text-emerald-700" />
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  Total Orders
                </p>

                <p className="text-xl font-black text-slate-900">
                  {orders.length}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Empty state */}
        {orders.length === 0 ? (
          <section className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm sm:px-8 sm:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
              <ShoppingBag size={36} className="text-emerald-600" />
            </div>

            <h2 className="mt-6 text-xl font-bold text-slate-900 sm:text-2xl">
              No orders yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 sm:text-base">
              Orders containing your products will appear here once customers
              make purchases.
            </p>

            <Link
              href="/dashboard/seller/products"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 hover:shadow-md"
            >
              Manage Products
            </Link>
          </section>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <section
                key={order.id}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Order header */}
                <div className="border-b border-slate-100 bg-slate-50/50 p-5 sm:p-6">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    {/* Customer */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                          Order #{order.id}
                        </span>

                        <span className="text-xs text-slate-400">
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-GH",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            },
                          )}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100">
                          <User size={19} className="text-slate-500" />
                        </div>

                        <div className="min-w-0">
                          <h2 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                            {order.recipientName}
                          </h2>

                          <div className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
                            <Phone size={13} />
                            <span>{order.phone}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Delivery */}
                    <div className="flex max-w-md items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                        <MapPin size={17} className="text-slate-600" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                          Delivery Address
                        </p>

                        <p className="mt-1 text-sm font-medium leading-5 text-slate-700">
                          {order.address}
                        </p>

                        {(order.city || order.region) && (
                          <p className="mt-1 text-sm text-slate-500">
                            {[order.city, order.region]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Seller items */}
                <div className="divide-y divide-slate-100">
                  {order.items.map((item) => {
                    const isUpdating = updatingItem === item.id;

                    return (
                      <div
                        key={item.id}
                        className="p-5 transition hover:bg-slate-50/50 sm:p-6"
                      >
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                          {/* Product */}
                          <div className="flex min-w-0 items-center gap-4">
                            <Link
                              href={`/shop/products/${item.product.id}`}
                              className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-24 sm:w-24"
                            >
                              <img
                                src={getImageUrl(item.product.imageUrl)}
                                alt={item.product.title}
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                            </Link>

                            <div className="min-w-0">
                              <Link
                                href={`/shop/products/${item.product.id}`}
                                className="line-clamp-2 text-sm font-bold text-slate-900 transition hover:text-emerald-700 sm:text-base"
                              >
                                {item.product.title}
                              </Link>

                              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                                <span>
                                  Quantity:{" "}
                                  <strong className="text-slate-700">
                                    {item.quantity}
                                  </strong>
                                </span>

                                <span className="hidden text-slate-300 sm:inline">
                                  •
                                </span>

                                <span>
                                  Unit price: ₵
                                  {Number(item.price).toLocaleString("en-GH", {
                                    minimumFractionDigits: 2,
                                  })}
                                </span>
                              </div>

                              <p className="mt-2 text-base font-black text-slate-900">
                                ₵
                                {(
                                  Number(item.price) * item.quantity
                                ).toLocaleString("en-GH", {
                                  minimumFractionDigits: 2,
                                })}
                              </p>
                            </div>
                          </div>

                          {/* Status */}
                          <div className="w-full lg:w-auto lg:min-w-[220px]">
                            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                              Order Status
                            </p>

                            <div className="relative">
                              <select
                                value={item.status}
                                disabled={isUpdating}
                                onChange={(e) =>
                                  handleStatusChange(
                                    item.id,
                                    e.target.value as OrderItemStatus,
                                  )
                                }
                                className={`w-full appearance-none rounded-xl border px-4 py-3 pr-10 text-sm font-bold outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:opacity-60 ${statusStyles[item.status]}`}
                              >
                                {(
                                  Object.keys(statusLabels) as OrderItemStatus[]
                                ).map((status) => (
                                  <option key={status} value={status}>
                                    {statusLabels[status]}
                                  </option>
                                ))}
                              </select>

                              {isUpdating ? (
                                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                                  <span className="block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                </span>
                              ) : (
                                <ChevronDown
                                  size={16}
                                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 opacity-60"
                                />
                              )}
                            </div>

                            <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${getStatusDot(
                                  item.status,
                                )}`}
                              />

                              {isUpdating
                                ? "Updating status..."
                                : `Currently ${statusLabels[item.status].toLowerCase()}`}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Footer hint */}
        {orders.length > 0 && (
          <div className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-400">
            <Clock3 size={14} />
            Keep order statuses updated so customers know what to expect.
          </div>
        )}
      </div>
    </main>
  );
}
