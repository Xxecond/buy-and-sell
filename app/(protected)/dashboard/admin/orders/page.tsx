"use client";

import { useState } from "react";

import {
  Package,
  User,
  MapPin,
  Phone,
  CreditCard,
  CalendarDays,
  ShoppingBag,
  Truck,
  ClipboardList,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import HeaderCard from "@/components/cards/AdminHeroCard";
import Modal from "@/components/ui/Modal";

import { useAdminOrders } from "@/features/order/hooks/useAdminOrders";

import type { AdminOrder } from "@/features/order/types";

const formatCurrency = (value: number | string | undefined) =>
  `GH₵ ${Number(value || 0).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatStatus = (status?: string) =>
  status
    ? status
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase())
    : "Unknown";

const formatDate = (date?: string) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const statusStyle = (status?: string) => {
  switch (status?.toUpperCase()) {
    case "DELIVERED":
    case "PAID":
      return "bg-emerald-50 text-emerald-700";

    case "SHIPPED":
      return "bg-blue-50 text-blue-700";

    case "PROCESSING":
      return "bg-purple-50 text-purple-700";

    case "PENDING":
      return "bg-amber-50 text-amber-700";

    case "CANCELLED":
    case "FAILED":
      return "bg-red-50 text-red-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
};

function StatusBadge({ status, label }: { status?: string; label?: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ${statusStyle(
        status,
      )}`}
    >
      {label && `${label}: `}
      {formatStatus(status)}
    </span>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-32 rounded-xl bg-slate-100" />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-20 rounded-xl bg-slate-100" />
        ))}
      </div>

      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-64 rounded-xl bg-slate-100" />
      ))}
    </div>
  );
}

function OrderCard({ order }: { order: AdminOrder }) {
  const totalUnits =
    order.items?.reduce((total, item) => total + item.quantity, 0) ?? 0;

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* Header */}

      <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <div className="flex items-center gap-2">
            <Package size={18} className="text-emerald-600" />

            <h3 className="font-bold text-slate-900">Order #{order.id}</h3>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <User size={13} />
              {order.buyer?.name || "Unknown buyer"}
            </span>

            <span className="flex items-center gap-1">
              <CalendarDays size={13} />
              {formatDate(order.createdAt)}
            </span>
          </div>

          {order.buyer?.email && (
            <p className="mt-1 text-xs text-slate-400">{order.buyer.email}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={order.paymentStatus} label="Payment" />

          <StatusBadge status={order.status} label="Order" />

          <p className="w-full text-right text-lg font-bold text-slate-900 sm:w-auto">
            {formatCurrency(order.totalPrice)}
          </p>
        </div>
      </div>

      {/* Content */}

      <div className="grid lg:grid-cols-[0.9fr_1.5fr]">
        {/* Delivery */}

        <section className="border-b border-slate-200 p-4 sm:p-5 lg:border-b-0 lg:border-r">
          <div className="mb-5 flex items-center gap-2">
            <Truck size={18} className="text-emerald-600" />

            <h4 className="font-bold text-slate-900">Delivery Details</h4>
          </div>

          <div className="grid gap-3 text-sm text-slate-600">
            <div className="flex items-start gap-3">
              <User size={16} className="mt-0.5 shrink-0 text-slate-400" />

              <div>
                <p className="text-xs text-slate-400">Recipient</p>
                <p className="font-semibold text-slate-800">
                  {order.recipientName || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone size={16} className="mt-0.5 shrink-0 text-slate-400" />

              <div>
                <p className="text-xs text-slate-400">Phone</p>
                <p className="font-semibold text-slate-800">
                  {order.phone || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin size={16} className="mt-0.5 shrink-0 text-slate-400" />

              <div>
                <p className="text-xs text-slate-400">Address</p>

                <p className="font-semibold text-slate-800">
                  {order.address || "—"}
                </p>

                <p className="text-xs text-slate-500">
                  {[order.city, order.region].filter(Boolean).join(", ") || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CreditCard
                size={16}
                className="mt-0.5 shrink-0 text-slate-400"
              />

              <div>
                <p className="text-xs text-slate-400">Payment Method</p>

                <p className="font-semibold text-slate-800">
                  {formatStatus(order.paymentMethod)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Items */}

        <section className="p-4 sm:p-5">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag size={18} className="text-emerald-600" />

              <h4 className="font-bold text-slate-900">Order Items</h4>
            </div>

            <span className="text-xs font-semibold text-slate-400">
              {order.items?.length || 0} items
            </span>
          </div>

          {!order.items?.length ? (
            <p className="py-6 text-center text-sm text-slate-400">
              No items found.
            </p>
          ) : (
            <div className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 sm:p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <Package
                        size={18}
                        className="mt-1 shrink-0 text-emerald-600"
                      />

                      <div>
                        <p className="font-bold text-slate-800">
                          {item.product?.title || "Unknown product"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Seller: {item.product?.seller?.name || "Unknown"}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-white px-2.5 py-1 text-xs text-slate-500">
                            Qty: {item.quantity}
                          </span>

                          <StatusBadge status={item.status} />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-5 sm:justify-end">
                      <div>
                        <p className="text-xs text-slate-400">Unit Price</p>

                        <p className="font-semibold text-slate-700">
                          {formatCurrency(item.price)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">Subtotal</p>

                        <p className="font-bold text-slate-900">
                          {formatCurrency(Number(item.price) * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Footer */}

      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
        <span className="text-xs font-medium text-slate-500">
          {totalUnits} total units
        </span>

        <div className="text-right">
          {order.shippingFee !== undefined && (
            <p className="text-xs text-slate-500">
              Shipping: {formatCurrency(order.shippingFee)}
            </p>
          )}

          <p className="text-sm font-bold text-emerald-700">
            Total: {formatCurrency(order.totalPrice)}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function AdminOrdersPage() {
  const { orders, loading, error, refetch, refreshing } = useAdminOrders();

  const [dismissedError, setDismissedError] = useState(false);

  const totalValue = orders.reduce(
    (total, order) => total + Number(order.totalPrice || 0),
    0,
  );

  const paidOrders = orders.filter(
    (order) => order.paymentStatus?.toUpperCase() === "PAID",
  ).length;

  const pendingOrders = orders.filter(
    (order) => order.status?.toUpperCase() === "PENDING",
  ).length;

  const stats = [
    {
      label: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Order Value",
      value: formatCurrency(totalValue),
      icon: CreditCard,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Paid Orders",
      value: paidOrders,
      icon: CheckCircle2,
      color: "text-teal-600",
      bg: "bg-teal-50",
    },
    {
      label: "Pending Orders",
      value: pendingOrders,
      icon: AlertCircle,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ];

  const handleRefresh = () => {
    setDismissedError(false);
    void refetch();
  };

  if (loading) {
    return (
      <main>
        <LoadingSkeleton />
      </main>
    );
  }

  return (
    <main className="space-y-8">
      {/* Error Modal */}

      {error && !dismissedError && (
        <Modal
          message="Unable to load orders. Please try again."
          singleButton={true}
          open={true}
          onConfirm={() => setDismissedError(true)}
        />
      )}

      {/* Header */}

      <HeaderCard
        icon={ClipboardList}
        title="Orders"
        description="Manage and monitor marketplace orders."
        rightContent={
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15 disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        }
      />

      {/* Statistics */}

      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${bg}`}
            >
              <Icon size={19} className={color} />
            </div>

            <div className="min-w-0">
              <p className="break-words text-xl font-bold text-slate-900">
                {value}
              </p>

              <p className="text-xs font-medium text-slate-500 md:text-sm">
                {label}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Orders */}

      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">All Orders</h2>

            <p className="mt-1 text-sm text-slate-500">
              {orders.length} orders found
            </p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
            <Package size={32} className="mx-auto text-slate-300" />

            <h3 className="mt-4 font-bold text-slate-800">No orders yet</h3>

            <button
              onClick={handleRefresh}
              className="mt-4 text-sm font-bold text-emerald-600 hover:text-emerald-700"
            >
              Refresh orders
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
