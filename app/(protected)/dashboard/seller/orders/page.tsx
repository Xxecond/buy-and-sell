"use client";

import { useState } from "react";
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
import Image from "next/image";
import { useQueryClient } from "@tanstack/react-query";

import { useSellerOrders, type SellerOrder, type SellerOrderItemStatus } from "@/features/order/hooks/useSellerOrders";
import {
  updateSellerOrderItemStatus,
} from "@/features/order/services/order";
import { queryKeys } from "@/lib/react-query/queryKeys";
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
  const queryClient = useQueryClient();
  const { data: orders = [], isLoading: loading, error } = useSellerOrders();
  const [updatingItem, setUpdatingItem] = useState<number | null>(null);

  const fetchOrders = async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.orders.seller, exact: true });
  };

  const handleStatusChange = async (itemId: number, status: SellerOrderItemStatus) => {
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
          <div className="space-y-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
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
            <h1 className="mt-5 text-xl font-bold text-slate-900">Something went wrong</h1>
            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
              We couldn&apos;t load your seller orders. Please try again.
            </p>
            <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {String(error)}
            </p>
            <button
              type="button"
              onClick={() => void fetchOrders()}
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
      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-12">
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-100/60 blur-3xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
                <Link href="/dashboard" className="font-medium text-slate-500 transition hover:text-emerald-700">
                  My Account
                </Link>
                <span className="text-slate-300">/</span>
                <span className="font-semibold text-slate-700">Seller Orders</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 sm:flex">
                  <ShoppingBag size={23} className="text-emerald-700" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Seller Center</p>
                  <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Orders Received</h1>
                </div>
              </div>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Review incoming orders, track fulfilment, and update each product item status.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void fetchOrders()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </section>

        {orders.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
            <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
            <h2 className="mt-4 text-xl font-bold text-slate-900">No orders yet</h2>
            <p className="mt-2 text-sm text-slate-600">When customers buy from your store, they will appear here.</p>
          </section>
        ) : (
          <section className="space-y-5">
            {orders.map((order: SellerOrder) => (
              <article key={order.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-bold text-slate-900 sm:text-lg">Order #{order.id}</h3>
                        <span className="rounded-full bg-slate-200 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                          {new Date(order.createdAt).toLocaleDateString("en-GH", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <User size={13} />
                          {order.recipientName}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Phone size={13} />
                          {order.phone}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600">
                      <MapPin size={14} className="text-emerald-700" />
                      {order.city || order.region || "Address available"}
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="space-y-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center">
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
                          <p className="truncate text-sm font-bold text-slate-900">{item.product.title}</p>
                          <p className="mt-1 text-xs text-slate-500">Qty: {item.quantity} • {item.price}</p>
                        </div>

                        <div className="flex items-center gap-3 sm:items-center">
                          <div className="flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${getStatusDot(item.status)}`} />
                            <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyles[item.status]}`}>
                              {statusLabels[item.status]}
                            </span>
                          </div>

                          <div className="relative">
                            <select
                              value={item.status}
                              onChange={(event) => void handleStatusChange(item.id, event.target.value as SellerOrderItemStatus)}
                              disabled={updatingItem === item.id}
                              className="appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2 pr-8 text-xs font-semibold text-slate-700 outline-none transition focus:border-emerald-200"
                            >
                              {Object.entries(statusLabels).map(([value, label]) => (
                                <option key={value} value={value}>
                                  {label}
                                </option>
                              ))}
                            </select>
                            <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
