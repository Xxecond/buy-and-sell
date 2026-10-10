"use client";

import { useEffect, useState } from "react";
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
} from "lucide-react";

import { getOrderById, cancelOrder } from "@/features/order/services/order";
import { getImageUrl } from "@/lib/imageUrl";

import { Order, OrderItemStatus } from "@/features/order/type";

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

export default function OrderDetailPage() {
  const params = useParams();

  const orderId = Number(params.id);

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getOrderById(orderId);

        setOrder(data);
      } catch (error: any) {
        setError(error?.response?.data?.message || "Failed to load order.");
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const handleCancelOrder = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmed) return;

    try {
      setCancelling(true);
      setCancelError("");

      await cancelOrder(orderId);

      const updatedOrder = await getOrderById(orderId);

      setOrder(updatedOrder);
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
            href="/orders"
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
                {error || "Order not found."}
              </p>

              <Link
                href="/orders"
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

  const subtotal = Number(order.totalPrice) - Number(order.shippingFee);

  const StatusIcon = getStatusIcon(order.status);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-5 py-7 sm:py-10 lg:px-8">
        {/* Back */}
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={16} />
          Back to orders
        </Link>

        {/* Order Header */}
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

            <div
              className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold ${getStatusStyles(
                order.status,
              )}`}
            >
              <StatusIcon size={16} />
              {status}
            </div>
          </div>

          {/* Cancel Order */}
          {canCancel && (
            <div className="relative mt-7 border-t border-slate-200/70 pt-5">
              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-600 shadow-sm transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <XCircle size={17} />

                {cancelling ? "Cancelling..." : "Cancel Order"}
              </button>

              {cancelError && (
                <p className="mt-2 text-sm font-medium text-red-600">
                  {cancelError}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Main Grid */}
        <div className="mt-7 grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="space-y-6 lg:col-span-2">
            {/* Order Items */}
            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5 sm:p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                    Your Purchase
                  </p>

                  <h2 className="mt-1 text-lg font-black text-slate-900">
                    Order Items
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Products included in this order.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {order.items.map((item) => {
                  const itemStatus = item.status || "PENDING";

                  return (
                    <div
                      key={item.id}
                      className="p-5 transition hover:bg-slate-50/60 sm:p-6"
                    >
                      <div className="flex gap-4">
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-slate-100 sm:h-28 sm:w-28">
                          <img
                            src={getImageUrl(item.product.imageUrl)}
                            alt={item.product.title}
                            className="h-full w-full object-cover transition duration-300 hover:scale-105"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                              <h3 className="truncate font-bold text-slate-900 sm:text-base">
                                {item.product.title}
                              </h3>

                              <p className="mt-1 text-sm text-slate-500">
                                Quantity:{" "}
                                <span className="font-semibold text-slate-700">
                                  {item.quantity}
                                </span>
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                Unit price: ₵
                                {Number(item.price).toLocaleString("en-GH", {
                                  minimumFractionDigits: 2,
                                })}
                              </p>
                            </div>

                            <p className="shrink-0 text-base font-black text-slate-900">
                              ₵
                              {(
                                Number(item.price) * Number(item.quantity)
                              ).toLocaleString("en-GH", {
                                minimumFractionDigits: 2,
                              })}
                            </p>
                          </div>

                          <div className="mt-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyles(
                                itemStatus,
                              )}`}
                            >
                              {itemStatus === "DELIVERED" && (
                                <CheckCircle2 size={13} />
                              )}

                              {itemStatus === "SHIPPED" && <Truck size={13} />}

                              {itemStatus === "PROCESSING" && (
                                <Package size={13} />
                              )}

                              {itemStatus === "PENDING" && <Clock3 size={13} />}

                              {itemStatus === "CANCELLED" && (
                                <XCircle size={13} />
                              )}

                              {itemStatusLabels[itemStatus]}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Delivery Information */}
            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Where It&apos;s Going
                </p>

                <h2 className="mt-1 text-lg font-black text-slate-900">
                  Delivery Information
                </h2>
              </div>

              <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
                {/* Recipient */}
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                    <User size={18} className="text-emerald-700" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Recipient
                    </p>

                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {order.recipientName}
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                    <Phone size={18} className="text-emerald-700" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Phone
                    </p>

                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {order.phone}
                    </p>
                  </div>
                </div>

                {/* Address */}
                <div className="flex gap-3 sm:col-span-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                    <MapPin size={18} className="text-emerald-700" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Delivery Address
                    </p>

                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {order.address}
                    </p>

                    {(order.city || order.region) && (
                      <p className="mt-1 text-sm text-slate-500">
                        {[order.city, order.region].filter(Boolean).join(", ")}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="h-fit space-y-6">
            {/* Order Summary */}
            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Payment
                </p>

                <h2 className="mt-1 text-lg font-black text-slate-900">
                  Order Summary
                </h2>
              </div>

              <div className="space-y-5 p-5 sm:p-6">
                {/* Subtotal */}
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">Subtotal</span>

                  <span className="font-bold text-slate-900">
                    ₵
                    {subtotal.toLocaleString("en-GH", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>

                {/* Shipping */}
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">Shipping</span>

                  <span className="font-bold text-slate-900">
                    {Number(order.shippingFee) === 0
                      ? "Free"
                      : `₵${Number(order.shippingFee).toLocaleString("en-GH", {
                          minimumFractionDigits: 2,
                        })}`}
                  </span>
                </div>

                {/* Total */}
                <div className="border-t border-slate-100 pt-5">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-bold text-slate-900">Total</span>

                    <span className="text-xl font-black text-emerald-700">
                      ₵
                      {Number(order.totalPrice).toLocaleString("en-GH", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>

                {/* Payment Details */}
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <CreditCard size={16} className="text-slate-500" />

                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Payment Details
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-500">Payment Method</span>

                      <span className="text-right font-bold text-slate-900">
                        {order.paymentMethod === "MOBILE_MONEY"
                          ? "Mobile Money"
                          : order.paymentMethod === "BANK_TRANSFER"
                            ? "Bank Transfer"
                            : "Card"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-500">Payment Status</span>

                      <span
                        className={`font-bold ${
                          order.paymentStatus === "PAID"
                            ? "text-emerald-600"
                            : order.paymentStatus === "FAILED"
                              ? "text-red-600"
                              : "text-amber-600"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Status Card */}
            <section className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                <StatusIcon size={19} className="text-emerald-400" />
              </div>

              <p className="mt-5 text-xs font-bold uppercase tracking-widest text-slate-400">
                Current Status
              </p>

              <h3 className="mt-1 text-lg font-black">{status}</h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                {order.status === "PENDING"
                  ? "Your order has been received and is waiting to be processed."
                  : order.status === "PROCESSING"
                    ? "Your order is currently being prepared."
                    : order.status === "SHIPPED"
                      ? "Your order has been shipped and is on its way."
                      : order.status === "DELIVERED"
                        ? "Your order has been successfully delivered."
                        : order.status === "CANCELLED"
                          ? "This order has been cancelled."
                          : "Your order status has been updated."}
              </p>
            </section>
          </aside>
        </div>

        {/* Continue Shopping */}
        <div className="mt-8 flex justify-center pb-4">
          <Link
            href="/shop/products"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
