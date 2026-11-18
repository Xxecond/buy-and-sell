"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import PageHeaderCard from "@/components/cards/HeroCard";
import { useOrders } from "@/features/order/hooks/useOrders";
import { getImageUrl } from "@/lib/imageUrl";

const getStatusDetails = (status: string) => {
  switch (status.toUpperCase()) {
    case "PENDING":
      return {
        label: "Pending",
        icon: Clock,
        className: "bg-amber-50 text-amber-700",
      };

    case "PROCESSING":
      return {
        label: "Processing",
        icon: Package,
        className: "bg-blue-50 text-blue-700",
      };

    case "SHIPPED":
      return {
        label: "Shipped",
        icon: Truck,
        className: "bg-purple-50 text-purple-700",
      };

    case "DELIVERED":
      return {
        label: "Delivered",
        icon: CheckCircle2,
        className: "bg-emerald-50 text-emerald-700",
      };

    case "CANCELLED":
      return {
        label: "Cancelled",
        icon: XCircle,
        className: "bg-red-50 text-red-700",
      };

    default:
      return {
        label: status,
        icon: Clock,
        className: "bg-slate-100 text-slate-600",
      };
  }
};

const getPaymentStatusDetails = (status?: string | null) => {
  switch (status?.toUpperCase()) {
    case "PAID":
      return {
        label: "Paid",
        className: "text-emerald-700",
      };

    case "FAILED":
      return {
        label: "Payment failed",
        className: "text-red-700",
      };

    case "REFUNDED":
      return {
        label: "Refunded",
        className: "text-blue-700",
      };

    default:
      return {
        label: "Payment pending",
        className: "text-amber-700",
      };
  }
};

const formatPaymentMethod = (method?: string | null) => {
  if (!method) return "Not specified";

  switch (method.toUpperCase()) {
    case "CASH_ON_DELIVERY":
      return "Cash on Delivery";

    case "MOBILE_MONEY":
      return "Mobile Money";

    case "BANK_TRANSFER":
      return "Bank Transfer";

    default:
      return method
        .toLowerCase()
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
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
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useOrders();

  const totalItems = orders.reduce(
    (total, order) =>
      total +
      order.items.reduce((itemTotal, item) => itemTotal + item.quantity, 0),
    0,
  );

  const totalSpent = orders.reduce(
    (total, order) => total + Number(order.totalPrice || 0),
    0,
  );

  const activeOrders = orders.filter((order) =>
    ["PENDING", "PROCESSING", "SHIPPED"].includes(order.status.toUpperCase()),
  ).length;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <PageHeaderCard
          eyebrow="Shopping Activity"
          title="My Orders"
          description="Track your purchases and delivery progress."
          icon={<Package size={24} />}
          gradient="from-emerald-50 via-white to-teal-50"
          iconBackground="bg-emerald-100"
          iconColor="text-emerald-700"
        />

        {/* Order Summary */}
        {!isLoading && !isError && orders.length > 0 && (
          <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
            <SummaryCard
              icon={<Receipt size={19} />}
              label="Total Orders"
              value={orders.length}
              color="bg-emerald-50 text-emerald-700"
            />

            <SummaryCard
              icon={<Package size={19} />}
              label="Items Ordered"
              value={totalItems}
              color="bg-blue-50 text-blue-700"
            />

            <SummaryCard
              icon={<Wallet size={19} />}
              label="Total Spent"
              value={formatCurrency(totalSpent)}
              color="bg-violet-50 text-violet-700"
              description={`${activeOrders} active orders`}
              className="col-span-2 lg:col-span-1"
            />
          </section>
        )}

        {/* Loading State */}
        {isLoading && (
          <section className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="h-4 w-32 rounded bg-slate-200" />
                <div className="mt-4 h-16 rounded-lg bg-slate-100" />
              </div>
            ))}
          </section>
        )}

        {/* Error State */}
        {isError && (
          <section className="rounded-xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm font-semibold text-red-700">
              {error instanceof Error
                ? error.message
                : "We couldn't load your orders."}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              disabled={isRefetching}
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-red-700 transition hover:text-red-900 disabled:opacity-50"
            >
              <RotateCcw
                size={15}
                className={isRefetching ? "animate-spin" : ""}
              />
              Try again
            </button>
          </section>
        )}

        {/* Empty State */}
        {!isLoading && !isError && orders.length === 0 && (
          <section className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
            <ShoppingBag className="mx-auto h-11 w-11 text-slate-300" />

            <h2 className="mt-3 text-lg font-bold text-slate-900">
              No orders yet
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your purchases will appear here when you place an order.
            </p>

            <Link href="/shop/products" className="mt-5 inline-block">
              <Button variant="special">
                Browse products
                <ArrowRight size={16} />
              </Button>
            </Link>
          </section>
        )}

        {/* Orders List */}
        {!isLoading && !isError && orders.length > 0 && (
          <section className="space-y-4">
            {orders.map((order) => {
              const status = getStatusDetails(order.status);
              const StatusIcon = status.icon;

              const paymentStatus = getPaymentStatusDetails(
                order.paymentStatus,
              );

              const isCashOnDelivery =
                order.paymentMethod?.toUpperCase() === "CASH_ON_DELIVERY";

              const paymentLabel =
                order.paymentStatus?.toUpperCase() === "PAID"
                  ? paymentStatus.label
                  : isCashOnDelivery
                    ? "Pay on delivery"
                    : paymentStatus.label;

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 sm:px-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-bold text-slate-900">
                          Order #{order.id}
                        </h2>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}
                        >
                          <StatusIcon size={13} />
                          {status.label}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-500">
                        Placed on {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <Link
                      href={`/shop/orders/${order.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
                    >
                      View details
                      <ArrowRight size={14} />
                    </Link>
                  </div>

                  <div className="p-4 sm:p-5">
                    {/* Payment Information */}
                    <div className="mb-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-slate-500">Payment method</p>
                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {formatPaymentMethod(order.paymentMethod)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Payment status</p>
                        <p
                          className={`mt-1 text-sm font-semibold ${
                            paymentStatus.className
                          }`}
                        >
                          {paymentLabel}
                        </p>
                      </div>

                      <div className="col-span-2 border-t border-slate-200 pt-3 sm:col-span-1 sm:border-t-0 sm:pt-0">
                        <p className="text-xs text-slate-500">Order total</p>
                        <p className="mt-1 text-sm font-bold text-slate-900">
                          {formatCurrency(order.totalPrice)}
                        </p>
                      </div>
                    </div>

                    {/* Ordered Products */}
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                            <Image
                              src={getImageUrl(item.product.imageUrl)}
                              alt={item.product.title}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-sm font-semibold text-slate-800">
                              {item.product.title}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Quantity: {item.quantity}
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
        )}

        {/* Continue Shopping */}
        {!isLoading && !isError && orders.length > 0 && (
          <div className="mt-6 flex justify-center">
            <Link href="/shop/products">
              <Button variant="special">
                Continue shopping
                <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  color,
  description,
  className = "",
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
  description?: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-4 ${className}`}
    >
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-lg ${color}`}
      >
        {icon}
      </div>

      <p className="mt-3 break-words text-xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-xs font-semibold text-slate-600">{label}</p>

      {description && (
        <p className="mt-1 text-xs text-slate-400">{description}</p>
      )}
    </div>
  );
}
