"use client";

import { useEffect, useState } from "react";
import {
  Package,
  User,
  Mail,
  MapPin,
  Phone,
  CreditCard,
  CalendarDays,
  ShoppingBag,
  Truck,
  ChevronRight,
  ClipboardList,
} from "lucide-react";

import { getAdminOrders } from "@/features/order/services/adminOrder";

const getStatusStyle = (status: string) => {
  switch (status) {
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700 border-emerald-100";

    case "SHIPPED":
      return "bg-blue-50 text-blue-700 border-blue-100";

    case "PROCESSING":
      return "bg-indigo-50 text-indigo-700 border-indigo-100";

    case "CANCELLED":
      return "bg-red-50 text-red-700 border-red-100";

    case "PAID":
      return "bg-emerald-50 text-emerald-700 border-emerald-100";

    case "PENDING":
      return "bg-amber-50 text-amber-700 border-amber-100";

    case "FAILED":
      return "bg-red-50 text-red-700 border-red-100";

    default:
      return "bg-slate-50 text-slate-600 border-slate-100";
  }
};

const formatStatus = (status?: string) => {
  if (!status) return "Unknown";

  return status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await getAdminOrders();

        setOrders(data);
      } catch (error) {
        console.error("Failed to load admin orders:", error);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-7 lg:px-8 lg:py-10">
          {/* Header skeleton */}
          <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 animate-pulse rounded-2xl bg-slate-100" />

              <div className="space-y-2">
                <div className="h-7 w-36 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-4 w-64 animate-pulse rounded-lg bg-slate-100" />
              </div>
            </div>
          </div>

          {/* Order skeletons */}
          <div className="space-y-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <div className="animate-pulse p-5 sm:p-6">
                  <div className="flex justify-between gap-4">
                    <div className="space-y-3">
                      <div className="h-5 w-32 rounded bg-slate-100" />
                      <div className="h-4 w-40 rounded bg-slate-100" />
                      <div className="h-4 w-52 rounded bg-slate-100" />
                    </div>

                    <div className="space-y-2">
                      <div className="h-7 w-24 rounded-full bg-slate-100" />
                      <div className="h-7 w-24 rounded-full bg-slate-100" />
                    </div>
                  </div>

                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <div className="h-5 w-28 rounded bg-slate-100" />
                    <div className="mt-4 h-20 rounded-xl bg-slate-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 lg:px-8 lg:py-10">
        {/* Page Header */}
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-100/60 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100">
                <ClipboardList size={27} className="text-emerald-700" />
              </div>

              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Platform Management
                </p>

                <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Orders
                </h1>

                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  Monitor customer orders, payments, deliveries, and seller
                  activity across the marketplace.
                </p>
              </div>
            </div>

            {orders.length > 0 && (
              <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur-sm">
                <ShoppingBag size={16} className="text-emerald-600" />
                {orders.length} {orders.length === 1 ? "Order" : "Orders"}
              </div>
            )}
          </div>
        </section>

        {orders.length === 0 ? (
          /* Empty State */
          <section className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm sm:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-50">
              <Package size={36} className="text-slate-300" />
            </div>

            <h2 className="mt-6 text-xl font-bold text-slate-900 sm:text-2xl">
              No orders found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Orders placed by customers will appear here once they start making
              purchases.
            </p>
          </section>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Order Header */}
                <div className="border-b border-slate-100 p-5 sm:p-6">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    {/* Order / Buyer */}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                          <Package size={19} className="text-emerald-700" />
                        </div>

                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Order
                          </p>

                          <h2 className="text-lg font-black text-slate-900">
                            #{order.id}
                          </h2>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:flex-wrap sm:gap-x-5">
                        <div className="flex items-center gap-2">
                          <User size={15} className="text-slate-400" />
                          <span>
                            Buyer:{" "}
                            <span className="font-semibold text-slate-700">
                              {order.buyer?.name || "Unknown"}
                            </span>
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Mail size={15} className="text-slate-400" />
                          <span className="break-all">
                            {order.buyer?.email || "No email"}
                          </span>
                        </div>

                        {order.createdAt && (
                          <div className="flex items-center gap-2">
                            <CalendarDays
                              size={15}
                              className="text-slate-400"
                            />
                            <span>
                              {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Status + Total */}
                    <div className="flex flex-col items-start gap-3 lg:items-end">
                      <div className="flex flex-wrap gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                            order.paymentStatus,
                          )}`}
                        >
                          Payment: {formatStatus(order.paymentStatus)}
                        </span>

                        <span
                          className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                            order.status,
                          )}`}
                        >
                          Order: {formatStatus(order.status)}
                        </span>
                      </div>

                      <p className="text-xl font-black text-slate-900">
                        GH₵ {Number(order.totalPrice || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Main Content */}
                <div className="grid lg:grid-cols-[1fr_1.5fr]">
                  {/* Delivery */}
                  <section className="border-b border-slate-100 p-5 sm:p-6 lg:border-b-0 lg:border-r">
                    <div className="mb-5 flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
                        <Truck size={17} className="text-emerald-700" />
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900">
                          Delivery Information
                        </h3>
                        <p className="text-xs text-slate-400">
                          Customer delivery details
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <User
                          size={16}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />

                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-400">
                            Recipient
                          </p>
                          <p className="mt-0.5 font-semibold text-slate-800">
                            {order.recipientName || "Not provided"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Phone
                          size={16}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />

                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-400">
                            Phone
                          </p>
                          <p className="mt-0.5 font-semibold text-slate-800">
                            {order.phone || "Not provided"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <MapPin
                          size={16}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />

                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-400">
                            Delivery Address
                          </p>

                          <p className="mt-0.5 break-words text-sm font-medium leading-5 text-slate-700">
                            {order.address || "Not provided"}
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            {order.city || "Unknown city"}
                            {order.region ? `, ${order.region}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <CreditCard
                          size={16}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />

                        <div>
                          <p className="text-xs font-medium text-slate-400">
                            Payment Method
                          </p>
                          <p className="mt-0.5 font-semibold text-slate-800">
                            {formatStatus(order.paymentMethod)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Products */}
                  <section className="p-5 sm:p-6">
                    <div className="mb-5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100">
                          <ShoppingBag size={17} className="text-slate-600" />
                        </div>

                        <div>
                          <h3 className="font-bold text-slate-900">
                            Order Items
                          </h3>
                          <p className="text-xs text-slate-400">
                            Products included in this order
                          </p>
                        </div>
                      </div>

                      <span className="rounded-full bg-slate-50 px-3 py-1 text-xs font-bold text-slate-500">
                        {order.items?.length || 0}{" "}
                        {order.items?.length === 1 ? "item" : "items"}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {order.items?.map((item: any) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 transition hover:bg-slate-50"
                        >
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                              <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm">
                                  <Package
                                    size={17}
                                    className="text-emerald-600"
                                  />
                                </div>

                                <div className="min-w-0">
                                  <p className="truncate font-bold text-slate-800">
                                    {item.product?.title || "Unknown product"}
                                  </p>

                                  <p className="mt-1 text-xs text-slate-500">
                                    Seller:{" "}
                                    <span className="font-semibold text-slate-700">
                                      {item.product?.seller?.name ||
                                        "Unknown seller"}
                                    </span>
                                  </p>
                                </div>
                              </div>

                              <div className="mt-3 flex flex-wrap items-center gap-2 pl-0 sm:pl-[52px]">
                                <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-500 shadow-sm">
                                  Qty: {item.quantity}
                                </span>

                                <span
                                  className={`rounded-full border px-2.5 py-1 text-xs font-bold ${getStatusStyle(
                                    item.status,
                                  )}`}
                                >
                                  {formatStatus(item.status)}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-3 sm:border-0 sm:pt-0 sm:text-right">
                              <div>
                                <p className="text-xs text-slate-400">
                                  Unit price
                                </p>

                                <p className="text-sm font-semibold text-slate-600">
                                  GH₵ {Number(item.price || 0).toFixed(2)}
                                </p>
                              </div>

                              <ChevronRight
                                size={17}
                                className="text-slate-300 sm:hidden"
                              />

                              <div>
                                <p className="text-xs text-slate-400">
                                  Subtotal
                                </p>

                                <p className="font-black text-slate-900">
                                  GH₵{" "}
                                  {(
                                    Number(item.price || 0) *
                                    Number(item.quantity || 0)
                                  ).toFixed(2)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                {/* Order Footer */}
                <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Package size={16} className="text-slate-400" />

                    <span>
                      {order.items?.reduce(
                        (total: number, item: any) =>
                          total + Number(item.quantity || 0),
                        0,
                      ) || 0}{" "}
                      total{" "}
                      {order.items?.reduce(
                        (total: number, item: any) =>
                          total + Number(item.quantity || 0),
                        0,
                      ) === 1
                        ? "unit"
                        : "units"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-5 sm:justify-end">
                    {order.shippingFee !== undefined && (
                      <div className="text-right">
                        <p className="text-xs text-slate-400">Shipping</p>
                        <p className="text-sm font-semibold text-slate-700">
                          GH₵ {Number(order.shippingFee || 0).toFixed(2)}
                        </p>
                      </div>
                    )}

                    <div className="text-right">
                      <p className="text-xs font-medium text-slate-400">
                        Order Total
                      </p>

                      <p className="text-lg font-black text-emerald-700">
                        GH₵ {Number(order.totalPrice || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
