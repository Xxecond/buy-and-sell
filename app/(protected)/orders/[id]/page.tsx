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
} from "lucide-react";

import {
  getOrderById,
  cancelOrder,
} from "@/features/order/services/order";

type OrderItemStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

type OrderItem = {
  id: number;
  quantity: number;
  price: string | number;
  status?: OrderItemStatus;
  product: {
    id: number;
    title: string;
    imageUrl: string;
  };
};

type Order = {
  id: number;
  totalPrice: string | number;
  shippingFee: string | number;
  status: string;
  createdAt: string;
  recipientName: string;
  phone: string;
  address: string;
  city?: string | null;
  region?: string | null;
  items: OrderItem[];
};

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
        setError(
          error?.response?.data?.message ||
            "Failed to load order."
        );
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
      "Are you sure you want to cancel this order?"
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
        error?.response?.data?.message ||
          "Failed to cancel order."
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />

          <div className="mt-6 h-32 animate-pulse rounded-2xl bg-white" />

          <div className="mt-6 h-64 animate-pulse rounded-2xl bg-white" />
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to orders
          </Link>

          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6">
            <h1 className="font-semibold text-red-700">
              Unable to load order
            </h1>

            <p className="mt-2 text-sm text-red-600">
              {error || "Order not found."}
            </p>
          </div>
        </div>
      </main>
    );
  }

  const status =
    orderStatusLabels[order.status] ||
    order.status;

  const canCancel = order.status === "PENDING";

  const subtotal =
    Number(order.totalPrice) -
    Number(order.shippingFee);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl">
        {/* Back */}
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to orders
        </Link>

        {/* Header */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100">
                  <Package
                    size={22}
                    className="text-slate-700"
                  />
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Order
                  </p>

                  <h1 className="text-2xl font-bold text-slate-900">
                    #{order.id}
                  </h1>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <Calendar size={15} />

                  {new Date(
                    order.createdAt
                  ).toLocaleDateString("en-GH", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>

                <span>•</span>

                <span>
                  {order.items.length}{" "}
                  {order.items.length === 1
                    ? "item"
                    : "items"}
                </span>
              </div>
            </div>

            <span
              className={`inline-flex w-fit rounded-full px-4 py-2 text-sm font-semibold ${
                order.status === "PENDING"
                  ? "bg-amber-100 text-amber-700"
                  : order.status === "PROCESSING"
                  ? "bg-blue-100 text-blue-700"
                  : order.status === "SHIPPED"
                  ? "bg-purple-100 text-purple-700"
                  : order.status === "DELIVERED"
                  ? "bg-emerald-100 text-emerald-700"
                  : order.status === "CANCELLED"
                  ? "bg-red-100 text-red-700"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {status}
            </span>
          </div>

          {/* Cancel */}
          {canCancel && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <XCircle size={17} />

                {cancelling
                  ? "Cancelling..."
                  : "Cancel Order"}
              </button>

              {cancelError && (
                <p className="mt-2 text-sm text-red-600">
                  {cancelError}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Main content */}
          <div className="space-y-6 lg:col-span-2">
            {/* Items */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5">
                <h2 className="font-semibold text-slate-900">
                  Order Items
                </h2>
              </div>

              <div className="divide-y divide-slate-100">
                {order.items.map((item) => {
                  const itemStatus =
                    item.status || "PENDING";

                  return (
                    <div
                      key={item.id}
                      className="p-5"
                    >
                      <div className="flex gap-4">
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.title}
                          className="h-24 w-24 shrink-0 rounded-xl object-cover"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <h3 className="font-medium text-slate-900">
                                {item.product.title}
                              </h3>

                              <p className="mt-1 text-sm text-slate-500">
                                Quantity:{" "}
                                {item.quantity}
                              </p>
                            </div>

                            <p className="font-semibold text-slate-900">
                              ₵
                              {(
                                Number(item.price) *
                                Number(item.quantity)
                              ).toLocaleString(
                                "en-GH",
                                {
                                  minimumFractionDigits: 2,
                                }
                              )}
                            </p>
                          </div>

                          {/* Item status */}
                          <div className="mt-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                itemStatus ===
                                "PENDING"
                                  ? "bg-amber-100 text-amber-700"
                                  : itemStatus ===
                                    "PROCESSING"
                                  ? "bg-blue-100 text-blue-700"
                                  : itemStatus ===
                                    "SHIPPED"
                                  ? "bg-purple-100 text-purple-700"
                                  : itemStatus ===
                                    "DELIVERED"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {itemStatusLabels[
                                itemStatus
                              ]}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Delivery information */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5">
                <h2 className="font-semibold text-slate-900">
                  Delivery Information
                </h2>
              </div>

              <div className="grid gap-5 p-5 sm:grid-cols-2">
                <div className="flex gap-3">
                  <User
                    size={18}
                    className="mt-0.5 shrink-0 text-slate-400"
                  />

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Recipient
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {order.recipientName}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Phone
                    size={18}
                    className="mt-0.5 shrink-0 text-slate-400"
                  />

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Phone
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {order.phone}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 sm:col-span-2">
                  <MapPin
                    size={18}
                    className="mt-0.5 shrink-0 text-slate-400"
                  />

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Delivery Address
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {order.address}
                    </p>

                    {(order.city ||
                      order.region) && (
                      <p className="mt-1 text-sm text-slate-500">
                        {[
                          order.city,
                          order.region,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Summary */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <h2 className="font-semibold text-slate-900">
                Order Summary
              </h2>
            </div>

            <div className="space-y-4 p-5">
              {/* Subtotal */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">
                  Subtotal
                </span>

                <span className="font-medium text-slate-900">
                  ₵
                  {subtotal.toLocaleString(
                    "en-GH",
                    {
                      minimumFractionDigits: 2,
                    }
                  )}
                </span>
              </div>

              {/* Shipping */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">
                  Shipping
                </span>

                <span className="font-medium text-slate-900">
                  {Number(order.shippingFee) ===
                  0
                    ? "Free"
                    : `₵${Number(
                        order.shippingFee
                      ).toLocaleString(
                        "en-GH",
                        {
                          minimumFractionDigits: 2,
                        }
                      )}`}
                </span>
              </div>

              {/* Total */}
              <div className="border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">
                    Total
                  </span>

                  <span className="text-xl font-bold text-slate-900">
                    ₵
                    {Number(
                      order.totalPrice
                    ).toLocaleString("en-GH", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Continue shopping */}
        <div className="mt-8 text-center">
          <Link
            href="/products"
            className="inline-flex items-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}