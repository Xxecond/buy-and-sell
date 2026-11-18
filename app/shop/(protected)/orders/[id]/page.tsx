"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  Calendar,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  Phone,
  Truck,
  User,
  XCircle,
  Clock3,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useOrder, useCancelOrder } from "@/features/order/hooks/useOrders";
import { getImageUrl } from "@/lib/imageUrl";

const formatCurrency = (amount: number | string) =>
  `GH₵ ${Number(amount || 0).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GH", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const orderStatuses: Record<
  string,
  { label: string; icon: typeof Clock3; styles: string }
> = {
  PENDING: {
    label: "Pending",
    icon: Clock3,
    styles: "bg-amber-50 text-amber-700 border-amber-100",
  },
  PROCESSING: {
    label: "Processing",
    icon: Package,
    styles: "bg-blue-50 text-blue-700 border-blue-100",
  },
  SHIPPED: {
    label: "Shipped",
    icon: Truck,
    styles: "bg-purple-50 text-purple-700 border-purple-100",
  },
  DELIVERED: {
    label: "Delivered",
    icon: CheckCircle2,
    styles: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: XCircle,
    styles: "bg-red-50 text-red-700 border-red-100",
  },
};

const paymentStatuses: Record<string, { label: string; styles: string }> = {
  PAID: {
    label: "Paid",
    styles: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  PENDING: {
    label: "Pending",
    styles: "bg-amber-50 text-amber-700 border-amber-100",
  },
  FAILED: {
    label: "Failed",
    styles: "bg-red-50 text-red-700 border-red-100",
  },
  REFUNDED: {
    label: "Refunded",
    styles: "bg-purple-50 text-purple-700 border-purple-100",
  },
};

const paymentMethods: Record<string, string> = {
  CASH_ON_DELIVERY: "Cash on Delivery",
  MOBILE_MONEY: "Mobile Money",
  BANK_TRANSFER: "Bank Transfer",
  CARD: "Card",
};

function getPaymentStatus(
  paymentStatus?: string | null,
  isCashOnDelivery = false,
  orderStatus?: string,
) {
  if (orderStatus === "CANCELLED" && paymentStatus !== "PAID") {
    return "Not due";
  }

  if (paymentStatus === "PAID") return "Paid";
  if (paymentStatus === "FAILED") return "Payment failed";
  if (paymentStatus === "REFUNDED") return "Refunded";

  return isCashOnDelivery ? "Due on delivery" : "Awaiting payment";
}

function LoadingState() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-6xl animate-pulse space-y-5">
        <div className="h-5 w-32 rounded bg-slate-200" />
        <div className="h-32 rounded-2xl bg-white" />
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="h-80 rounded-2xl bg-white lg:col-span-2" />
          <div className="h-80 rounded-2xl bg-white" />
        </div>
      </div>
    </main>
  );
}

function OrderSection({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
          {icon}
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
      </div>

      {children}
    </section>
  );
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params.id);

  const { data: order, isLoading, isError, error, refetch } = useOrder(orderId);

  const cancelMutation = useCancelOrder();

  const [showCancelModal, setShowCancelModal] = useState(false);

  if (isLoading) return <LoadingState />;

  if (isError || !order) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/shop/orders"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-emerald-700"
          >
            <ArrowLeft size={16} />
            Back to orders
          </Link>

          <section className="mt-5 rounded-xl border border-red-200 bg-white p-6">
            <XCircle size={30} className="text-red-500" />

            <h1 className="mt-3 text-lg font-bold text-slate-900">
              Unable to load order
            </h1>

            <p className="mt-1 text-sm text-slate-600">
              {error instanceof Error ? error.message : "Order not found."}
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <Button type="button" variant="special" onClick={() => refetch()}>
                Try again
              </Button>

              <Link href="/shop/orders">
                <Button variant="outline">Back to orders</Button>
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const status = orderStatuses[order.status] ?? {
    label: order.status,
    icon: Package,
    styles: "bg-slate-50 text-slate-700 border-slate-100",
  };

  const StatusIcon = status.icon;

  const paymentStatus =
    paymentStatuses[order.paymentStatus ?? ""] ?? paymentStatuses.PENDING;

  const isCashOnDelivery = order.paymentMethod === "CASH_ON_DELIVERY";
  const isPaid = order.paymentStatus === "PAID";
  const isCancelled = order.status === "CANCELLED";

  const paymentLabel = getPaymentStatus(
    order.paymentStatus,
    isCashOnDelivery,
    order.status,
  );

  const canCancel = order.status === "PENDING";

  const shippingFee = Number(order.shippingFee || 0);
  const totalPrice = Number(order.totalPrice || 0);
  const subtotal = totalPrice - shippingFee;

  const handleCancelOrder = () => {
    cancelMutation.mutate(orderId, {
      onSuccess: () => setShowCancelModal(false),
    });
  };

  const cancellationError = cancelMutation.error as {
    response?: { data?: { message?: string } };
    message?: string;
  } | null;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <Link
          href="/shop/orders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={16} />
          Back to orders
        </Link>

        {/* Order Header */}
        <section className="mt-5 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Order details
              </p>

              <h1 className="mt-2 text-2xl font-black text-slate-900">
                Order #{order.id}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <Calendar size={14} />
                {formatDate(order.createdAt)}
                <span>·</span>
                {order.items.length}{" "}
                {order.items.length === 1 ? "item" : "items"}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <StatusBadge
                label={paymentLabel}
                styles={paymentStatus.styles}
                icon={<CreditCard size={13} />}
              />

              <StatusBadge
                label={status.label}
                styles={status.styles}
                icon={<StatusIcon size={13} />}
              />
            </div>
          </div>
        </section>

        {cancellationError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {cancellationError.response?.data?.message ||
              cancellationError.message ||
              "Failed to cancel order."}
          </div>
        )}

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-3">
          {/* Main Content */}
          <div className="space-y-5 lg:col-span-2">
            {/* Products */}
            <OrderSection
              title="Order items"
              subtitle={`${order.items.length} products`}
              icon={<Package size={18} />}
            >
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                  >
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
                      <p className="line-clamp-2 text-sm font-semibold text-slate-900">
                        {item.product.title}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Qty: {item.quantity} · {formatCurrency(item.price)} each
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-bold text-slate-900">
                      {formatCurrency(
                        Number(item.price) * Number(item.quantity),
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </OrderSection>

            {/* Shipping */}
            <OrderSection
              title="Shipping information"
              subtitle="Delivery details"
              icon={<MapPin size={18} />}
            >
              <div className="grid gap-4 text-sm sm:grid-cols-2">
                <InfoItem
                  icon={<User size={16} />}
                  label="Recipient"
                  value={order.recipientName || "Customer"}
                />

                <InfoItem
                  icon={<Phone size={16} />}
                  label="Phone number"
                  value={order.phone || "No phone number"}
                />

                <InfoItem
                  icon={<MapPin size={16} />}
                  label="Delivery address"
                  value={
                    <>
                      {order.address || "No address provided"}
                      {order.city && (
                        <span className="block text-slate-500">
                          {order.city}, {order.region || "GH"}
                        </span>
                      )}
                    </>
                  }
                  className="sm:col-span-2"
                />
              </div>
            </OrderSection>
          </div>

          {/* Payment Summary */}
          <aside className="lg:sticky lg:top-6">
            <OrderSection
              title="Payment summary"
              subtitle="Payment and order totals"
              icon={
                isCashOnDelivery ? (
                  <Banknote size={18} />
                ) : (
                  <CreditCard size={18} />
                )
              }
            >
              <div className="mb-4 space-y-3 rounded-lg bg-slate-50 p-3">
                <div>
                  <p className="text-xs text-slate-500">Payment method</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {paymentMethods[order.paymentMethod ?? ""] ||
                      order.paymentMethod ||
                      "Not specified"}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">Payment status</p>
                  <span
                    className={`rounded-full border px-2 py-1 text-xs font-semibold ${paymentStatus.styles}`}
                  >
                    {paymentLabel}
                  </span>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <PriceRow label="Subtotal" value={formatCurrency(subtotal)} />
                <PriceRow
                  label="Shipping"
                  value={formatCurrency(shippingFee)}
                />
                <PriceRow label="Tax" value={formatCurrency(0)} />

                <div className="border-t border-slate-200 pt-3">
                  <PriceRow
                    label="Total"
                    value={formatCurrency(totalPrice)}
                    bold
                  />
                </div>
              </div>

              {isCashOnDelivery && !isPaid && !isCancelled && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                  Payment is due when your order is delivered.
                </div>
              )}

              {canCancel && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      cancelMutation.reset();
                      setShowCancelModal(true);
                    }}
                    className="w-full rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Cancel order
                  </button>

                  <p className="mt-2 text-center text-xs text-slate-400">
                    Cancellation is available while your order is pending.
                  </p>
                </div>
              )}
            </OrderSection>
          </aside>
        </div>
      </div>

      {/* Cancellation Confirmation */}
      {showCancelModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowCancelModal(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <XCircle size={22} />
            </div>

            <h2
              id="cancel-order-title"
              className="mt-4 text-lg font-bold text-slate-900"
            >
              Cancel this order?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Are you sure you want to cancel order #{order.id}? This action
              cannot be undone.
            </p>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={cancelMutation.isPending}
                onClick={() => setShowCancelModal(false)}
              >
                Keep order
              </Button>

              <Button
                type="button"
                disabled={cancelMutation.isPending}
                onClick={handleCancelOrder}
                className="bg-red-600 text-white hover:bg-red-700"
              >
                {cancelMutation.isPending
                  ? "Cancelling..."
                  : "Confirm cancellation"}
              </Button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function StatusBadge({
  label,
  styles,
  icon,
}: {
  label: string;
  styles: string;
  icon: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${styles}`}
    >
      {icon}
      {label}
    </span>
  );
}

function InfoItem({
  icon,
  label,
  value,
  className = "",
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex min-w-0 items-start gap-2.5 ${className}`}>
      <span className="mt-0.5 shrink-0 text-slate-400">{icon}</span>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <div className="mt-1 break-words text-sm text-slate-800">{value}</div>
      </div>
    </div>
  );
}

function PriceRow({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={bold ? "font-bold text-slate-900" : "text-slate-500"}>
        {label}
      </span>

      <span
        className={
          bold
            ? "text-base font-black text-slate-900"
            : "font-medium text-slate-800"
        }
      >
        {value}
      </span>
    </div>
  );
}
