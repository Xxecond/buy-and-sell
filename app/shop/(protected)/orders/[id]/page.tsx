"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Package,
  MapPin,
  Phone,
  User,
  Calendar,
  XCircle,
  CreditCard,
  CheckCircle2,
  Truck,
  Clock3,
  Banknote,
} from "lucide-react";
import Image from "next/image";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { cancelOrder, getOrderById } from "@/features/order/services/order";
import { getImageUrl } from "@/lib/imageUrl";
import { Order, OrderItemStatus } from "@/features/order/types";
import { queryKeys } from "@/lib/react-query/queryKeys";

const orderStatusLabels: Record<string, string> = {
  PENDING: "Pending",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const itemStatusLabels: Record<OrderItemStatus, string> = {
  PENDING: "Pending",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const getStatusStyles = (status: string) => {
  switch (status) {
    case "PENDING":
      return "bg-amber-50 text-amber-700 border-amber-100";
    case "PROCESSING":
      return "bg-blue-50 text-blue-700 border-blue-100";
    case "SHIPPED":
      return "bg-purple-50 text-purple-700 border-purple-100";
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700 border-emerald-100";
    case "CANCELLED":
      return "bg-red-50 text-red-700 border-red-100";
    default:
      return "bg-slate-50 text-slate-700 border-slate-100";
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "PENDING":
      return Clock3;
    case "PROCESSING":
      return Package;
    case "SHIPPED":
      return Truck;
    case "DELIVERED":
      return CheckCircle2;
    case "CANCELLED":
      return XCircle;
    default:
      return Package;
  }
};

const getPaymentMethodLabel = (method?: string | null) => {
  if (!method) return "Not specified";

  switch (method) {
    case "CASH_ON_DELIVERY":
      return "Cash on Delivery";
    case "MOBILE_MONEY":
      return "Mobile Money";
    case "BANK_TRANSFER":
      return "Bank Transfer";
    case "CARD":
      return "Card";
    default:
      return method.replaceAll("_", " ");
  }
};

const getPaymentStatusLabel = (status?: string | null) => {
  switch (status) {
    case "PAID":
      return "Paid";
    case "PENDING":
      return "Payment Pending";
    case "FAILED":
      return "Payment Failed";
    case "REFUNDED":
      return "Refunded";
    default:
      return status || "Pending";
  }
};

const getPaymentStatusStyles = (status?: string | null) => {
  switch (status) {
    case "PAID":
      return "bg-emerald-50 text-emerald-700 border-emerald-100";
    case "FAILED":
      return "bg-red-50 text-red-700 border-red-100";
    case "REFUNDED":
      return "bg-purple-50 text-purple-700 border-purple-100";
    default:
      return "bg-amber-50 text-amber-700 border-amber-100";
  }
};

export default function OrderDetailPage() {
  const params = useParams();
  const queryClient = useQueryClient();

  const orderId = Number(params.id);

  const {
    data: order,
    isLoading: loading,
    error,
  } = useQuery<Order | null>({
    queryKey: queryKeys.orders.detail(orderId),
    queryFn: () => getOrderById(orderId),
    enabled: Number.isInteger(orderId) && orderId > 0,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });

  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  const handleCancelOrder = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmed) return;

    try {
      setCancelling(true);
      setCancelError("");

      await cancelOrder(orderId);

      await queryClient.invalidateQueries({
        queryKey: queryKeys.orders.detail(orderId),
      });

      await queryClient.invalidateQueries({
        queryKey: queryKeys.orders.all,
      });
    } catch (error: any) {
      setCancelError(
        error?.response?.data?.message || "Failed to cancel order.",
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-6xl px-5 py-7 sm:py-10 lg:px-8">
          <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />

          <div className="mt-6 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
            <div className="h-40 animate-pulse bg-slate-100" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="h-80 animate-pulse rounded-2xl bg-white" />
              <div className="h-52 animate-pulse rounded-2xl bg-white" />
            </div>

            <div className="h-72 animate-pulse rounded-2xl bg-white" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-6xl px-5 py-7 sm:py-10 lg:px-8">
          <Link
            href="/shop/orders"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
          >
            <ArrowLeft size={16} />
            Back to orders
          </Link>

          <div className="mt-6 overflow-hidden rounded-3xl border border-red-100 bg-white shadow-sm">
            <div className="bg-red-50 p-6 sm:p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100">
                <XCircle size={23} className="text-red-600" />
              </div>

              <h1 className="mt-5 text-xl font-black text-slate-900">
                Unable to load order
              </h1>

              <p className="mt-2 text-sm leading-6 text-red-600">
                {(error as Error)?.message || "Order not found."}
              </p>

              <Link
                href="/shop/orders"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                <ArrowLeft size={16} />
                Back to Orders
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const status = orderStatusLabels[order.status] || order.status;
  const canCancel = order.status === "PENDING";
  const subtotal = Number(order.totalPrice) - Number(order.shippingFee || 0);
  const StatusIcon = getStatusIcon(order.status);
  const isCashOnDelivery = order.paymentMethod === "CASH_ON_DELIVERY";

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-5 py-7 sm:py-10 lg:px-8">
        <Link
          href="/shop/orders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={16} />
          Back to orders
        </Link>

        <section className="relative mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-emerald-100/60 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Order Details
              </p>

              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm">
                  <Package size={23} className="text-emerald-700" />
                </div>

                <div>
                  <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                    Order #{order.id}
                  </h1>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={14} />
                      {new Date(order.createdAt).toLocaleDateString("en-GH", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>

                    <span className="text-slate-300">•</span>

                    <span>
                      {order.items.length}{" "}
                      {order.items.length === 1 ? "item" : "items"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-3 sm:items-end">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-bold ${getPaymentStatusStyles(order.paymentStatus)}`}
              >
                <CreditCard size={15} />
                {getPaymentStatusLabel(order.paymentStatus)}
              </div>

              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-bold ${getStatusStyles(order.status)}`}
              >
                <StatusIcon size={15} />
                {status}
              </div>
            </div>
          </div>
        </section>

        {cancelError && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {cancelError}
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                  <Package size={18} className="text-slate-700" />
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  Order items
                </h2>
              </div>

              <div className="space-y-4">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center"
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
                        Qty: {item.quantity} • GH₵{" "}
                        {Number(item.price).toFixed(2)} each
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <p className="text-sm font-black text-slate-900">
                        GH₵{" "}
                        {(
                          Number(item.price) * Number(item.quantity || 0)
                        ).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                  <MapPin size={18} className="text-slate-700" />
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  Shipping information
                </h2>
              </div>

              <div className="space-y-4 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <User size={16} className="mt-0.5 text-slate-400" />

                  <div>
                    <p className="font-semibold text-slate-900">Customer</p>
                    <p>{order.recipientName || "Customer"}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin size={16} className="mt-0.5 text-slate-400" />

                  <div>
                    <p className="font-semibold text-slate-900">Address</p>
                    <p>{order.address || "No address provided"}</p>

                    {order.city && (
                      <p>
                        {order.city}, {order.region || "GH"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone size={16} className="mt-0.5 text-slate-400" />

                  <div>
                    <p className="font-semibold text-slate-900">Phone</p>
                    <p>{order.phone || "No phone number"}</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                  {isCashOnDelivery ? (
                    <Banknote size={18} className="text-slate-700" />
                  ) : (
                    <CreditCard size={18} className="text-slate-700" />
                  )}
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  Payment summary
                </h2>
              </div>

              <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Payment method
                </p>

                <p className="mt-1 font-bold text-slate-900">
                  {getPaymentMethodLabel(order.paymentMethod)}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  {isCashOnDelivery
                    ? order.paymentStatus === "PAID"
                      ? "Your payment has been confirmed."
                      : order.status === "CANCELLED"
                        ? "This order has been cancelled. No payment is due."
                        : "Please pay the delivery agent when your order arrives."
                    : order.paymentStatus === "PAID"
                      ? "Your payment has been received."
                      : "Your payment has not yet been confirmed."}
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>GH₵ {subtotal.toFixed(2)}</span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Shipping</span>
                  <span>GH₵ {Number(order.shippingFee || 0).toFixed(2)}</span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Tax</span>
                  <span>GH₵ 0.00</span>
                </div>

                <div className="my-2 h-px bg-slate-200" />

                <div className="flex items-center justify-between text-base font-black text-slate-900">
                  <span>Total</span>
                  <span>GH₵ {Number(order.totalPrice).toFixed(2)}</span>
                </div>

                {isCashOnDelivery && order.paymentStatus !== "PAID" && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                    Payment is due upon delivery. Please have the exact amount
                    ready if possible.
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                  <Calendar size={18} className="text-slate-700" />
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  Order status
                </h2>
              </div>

              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex items-center justify-between gap-3">
                  <span>Payment</span>

                  <span
                    className={`text-right font-semibold ${
                      order.paymentStatus === "PAID"
                        ? "text-emerald-700"
                        : order.paymentStatus === "FAILED"
                          ? "text-red-600"
                          : "text-amber-600"
                    }`}
                  >
                    {getPaymentStatusLabel(order.paymentStatus)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span>Method</span>

                  <span className="text-right font-semibold text-slate-900">
                    {getPaymentMethodLabel(order.paymentMethod)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span>Delivery</span>

                  <span className="font-semibold text-slate-900">{status}</span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span>Order ID</span>

                  <span className="font-semibold text-slate-900">
                    #{order.id}
                  </span>
                </div>
              </div>

              {canCancel && (
                <button
                  type="button"
                  onClick={handleCancelOrder}
                  disabled={cancelling}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <XCircle size={16} />
                  {cancelling ? "Cancelling..." : "Cancel Order"}
                </button>
              )}
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
