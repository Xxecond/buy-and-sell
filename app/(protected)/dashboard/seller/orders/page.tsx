"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  ArrowRight,
  ChevronDown,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShoppingBag,
  User,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui";

import SellerHeroCard from "@/components/cards/sellerHeroCard";
import Modal from "@/components/ui/Modal";

import {
  useSellerOrders,
  type SellerOrder,
  type SellerOrderItemStatus,
} from "@/features/order/hooks/useSellerOrders";

import { useSellerOrderActions } from "@/features/order/hooks/useSellerOrderActions";

import { getImageUrl } from "@/lib/imageUrl";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type OrderFilter = "ALL" | SellerOrderItemStatus;

type ModalState = {
  message: string;
  singleButton: boolean;
  onConfirm: () => void;
};

const statusLabels: Record<SellerOrderItemStatus, string> = {
  PENDING: "Pending",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const statusStyles: Record<SellerOrderItemStatus, string> = {
  PENDING: "border-amber-100 bg-amber-50 text-amber-700",
  PROCESSING: "border-blue-100 bg-blue-50 text-blue-700",
  SHIPPED: "border-violet-100 bg-violet-50 text-violet-700",
  DELIVERED: "border-emerald-100 bg-emerald-50 text-emerald-700",
  CANCELLED: "border-red-100 bg-red-50 text-red-700",
};

const statusDots: Record<SellerOrderItemStatus, string> = {
  PENDING: "bg-amber-500",
  PROCESSING: "bg-blue-500",
  SHIPPED: "bg-violet-500",
  DELIVERED: "bg-emerald-500",
  CANCELLED: "bg-red-500",
};

const allowedTransitions: Record<
  SellerOrderItemStatus,
  SellerOrderItemStatus[]
> = {
  PENDING: ["PROCESSING"],
  PROCESSING: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const formatCurrency = (value: string | number) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return String(value);

  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (date: string | Date) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getErrorMessage = (error: unknown) => {
  const message = (
    error as {
      response?: {
        data?: {
          message?: string;
        };
      };
    }
  )?.response?.data?.message;

  return message || "Something went wrong. Please try again.";
};

export default function SellerOrdersPage() {
  const {
    data: orders = [],
    isLoading,
    error,
    isFetching,
    refetch,
  } = useSellerOrders();

  const { updateStatus, confirmCash } = useSellerOrderActions();

  const [filter, setFilter] = useState<OrderFilter>("ALL");
  const [updatingItem, setUpdatingItem] = useState<number | null>(null);
  const [confirmingCashOrder, setConfirmingCashOrder] = useState<number | null>(
    null,
  );

  const [modal, setModal] = useState<ModalState | null>(null);

  const closeModal = () => setModal(null);

  const showModal = (
    message: string,
    singleButton = true,
    onConfirm: () => void = closeModal,
  ) => {
    setModal({
      message,
      singleButton,
      onConfirm,
    });
  };

  const handleRefresh = async () => {
    try {
      const result = await refetch();

      if (result.error) {
        showModal("Unable to refresh your orders. Please try again.");
      }
    } catch {
      showModal("Unable to refresh your orders. Please try again.");
    }
  };

  const handleStatusUpdate = async (
    itemId: number,
    status: SellerOrderItemStatus,
  ) => {
    try {
      setUpdatingItem(itemId);

      await updateStatus({ itemId, status });

      showModal(`Order item updated to ${statusLabels[status].toLowerCase()}.`);
    } catch (error: unknown) {
      showModal(getErrorMessage(error));
    } finally {
      setUpdatingItem(null);
    }
  };

  const handleCashConfirmation = async (orderId: number) => {
    try {
      setConfirmingCashOrder(orderId);

      await confirmCash(orderId);

      showModal(`Cash collection confirmed for order #${orderId}.`);
    } catch (error: unknown) {
      showModal(getErrorMessage(error));
    } finally {
      setConfirmingCashOrder(null);
    }
  };

  const requestCashConfirmation = (orderId: number) => {
    showModal(
      `Are you sure you have received the cash payment for order #${orderId}?`,
      false,
      () => {
        closeModal();
        void handleCashConfirmation(orderId);
      },
    );
  };

  const handleStatusChange = async (
    itemId: number,
    currentStatus: SellerOrderItemStatus,
    nextStatus: SellerOrderItemStatus,
    paymentMethod: SellerOrder["paymentMethod"],
    paymentStatus: SellerOrder["paymentStatus"],
  ) => {
    if (currentStatus === nextStatus) return;

    if (!allowedTransitions[currentStatus].includes(nextStatus)) {
      showModal(
        `You cannot change ${statusLabels[currentStatus].toLowerCase()} orders to ${statusLabels[nextStatus].toLowerCase()}.`,
      );
      return;
    }

    if (paymentStatus !== "PAID" && paymentMethod !== "CASH_ON_DELIVERY") {
      showModal("This order cannot be processed until payment is confirmed.");
      return;
    }

    await handleStatusUpdate(itemId, nextStatus);
  };

  const filteredOrders = useMemo(() => {
    if (filter === "ALL") return orders;

    return orders
      .map((order) => ({
        ...order,
        items: order.items.filter((item) => item.status === filter),
      }))
      .filter((order) => order.items.length > 0);
  }, [orders, filter]);

  const counts = useMemo(() => {
    const items = orders.flatMap((order) => order.items);

    return {
      ALL: items.length,
      PENDING: items.filter((item) => item.status === "PENDING").length,
      PROCESSING: items.filter((item) => item.status === "PROCESSING").length,
      SHIPPED: items.filter((item) => item.status === "SHIPPED").length,
      DELIVERED: items.filter((item) => item.status === "DELIVERED").length,
      CANCELLED: items.filter((item) => item.status === "CANCELLED").length,
    };
  }, [orders]);

  if (isLoading) {
    return (
      <main className="min-h-[60vh]">
        <div className="mx-auto max-w-7xl space-y-6 animate-pulse">
          <div className="rounded-2xl bg-slate-200 p-8">
            <div className="h-4 w-32 rounded bg-slate-300" />
            <div className="mt-4 h-8 w-56 rounded bg-slate-300" />
            <div className="mt-3 h-4 max-w-md rounded bg-slate-300" />
          </div>

          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-slate-100 bg-white p-6"
            >
              <div className="h-5 w-40 rounded bg-slate-100" />

              <div className="mt-5 flex gap-4">
                <div className="h-20 w-20 rounded-xl bg-slate-100" />
                <div className="flex-1 space-y-3">
                  <div className="h-4 w-1/2 rounded bg-slate-100" />
                  <div className="h-3 w-1/3 rounded bg-slate-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    );
  }

  if (error && orders.length === 0) {
    return (
      <main className="min-h-[60vh]">
        <section className="mx-auto max-w-3xl rounded-2xl border border-red-100 bg-white p-8 shadow-sm">
          <AlertCircle className="h-10 w-10 text-red-600" />

          <h1 className="mt-5 text-xl font-bold text-slate-900">
            Unable to load your orders
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            We couldn&apos;t retrieve your orders. Please try again.
          </p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-[60vh]">
      {modal && (
        <Modal
          message={modal.message}
          singleButton={modal.singleButton}
          open={!!modal}
          onCancel={closeModal}
          onConfirm={modal.onConfirm}
        />
      )}

      <div className="mx-auto max-w-7xl">
        <SellerHeroCard
          eyebrow="Order Management"
          title="Orders Received"
          description="Manage customer purchases and track fulfilment."
          icon={ShoppingBag}
          rightContent={
            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={isFetching}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={isFetching ? "animate-spin" : ""}
              />
              {isFetching ? "Refreshing..." : "Refresh"}
            </button>
          }
        />

        <section className="mb-6">
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-bold text-slate-900">Your Orders</h2>

            <p className="text-sm text-slate-500">
              {counts.ALL} {counts.ALL === 1 ? "item" : "items"} across your
              orders
            </p>
          </div>

          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
            {(
              [
                "ALL",
                "PENDING",
                "PROCESSING",
                "SHIPPED",
                "DELIVERED",
                "CANCELLED",
              ] as OrderFilter[]
            ).map((status) => {
              const active = filter === status;

              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilter(status)}
                  aria-pressed={active}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:text-emerald-700"
                  }`}
                >
                  {status === "ALL" ? "All Orders" : statusLabels[status]}

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      active
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {counts[status]}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {orders.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-emerald-200 bg-white px-6 py-14 text-center shadow-sm">
            <ShoppingBag size={30} className="mx-auto text-emerald-600" />

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              No orders yet
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Customer purchases will appear here.
            </p>

            <Link href="/dashboard/seller/products">
              <Button variant="special" className="max-w-sm mt-6">
                View My Products
                <ArrowRight size={16} />
              </Button>
            </Link>
          </section>
        ) : filteredOrders.length === 0 ? (
          <section className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
            <Package size={36} className="mx-auto text-slate-300" />

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              No{" "}
              {filter === "ALL" ? "" : `${statusLabels[filter].toLowerCase()} `}
              orders found
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              No orders match this filter.
            </p>

            <button
              type="button"
              onClick={() => setFilter("ALL")}
              className="mt-5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View all orders
            </button>
          </section>
        ) : (
          <section className="space-y-5">
            {filteredOrders.map((order: SellerOrder) => {
              const isCashOnDelivery =
                order.paymentMethod === "CASH_ON_DELIVERY";

              const paymentConfirmed = order.paymentStatus === "PAID";

              const canFulfilOrder = isCashOnDelivery || paymentConfirmed;

              const needsCashConfirmation =
                isCashOnDelivery &&
                order.paymentStatus === "PENDING" &&
                order.items.length > 0 &&
                order.items.every((item) => item.status === "DELIVERED");

              const cashConfirmationInProgress =
                confirmingCashOrder === Number(order.id);

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                            Order #{order.id}
                          </h3>

                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                            {formatDate(order.createdAt)}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 sm:text-sm">
                          <span className="inline-flex items-center gap-1.5">
                            <User size={15} className="text-emerald-600" />
                            {order.recipientName}
                          </span>

                          <a
                            href={`tel:${order.phone}`}
                            className="inline-flex items-center gap-1.5 hover:text-emerald-700"
                          >
                            <Phone size={14} className="text-emerald-600" />
                            {order.phone}
                          </a>
                        </div>
                      </div>

                      <div className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-100 bg-emerald-50/50 px-3 py-2 text-xs font-medium text-slate-600 sm:text-sm lg:self-center">
                        <MapPin size={15} className="text-emerald-700" />
                        {order.city || order.region || "Address available"}
                      </div>
                    </div>

                    {isCashOnDelivery && (
                      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            Cash on Delivery
                          </p>

                          <p className="mt-1 text-xs text-slate-600">
                            Payment status:{" "}
                            <span
                              className={`font-semibold ${
                                paymentConfirmed
                                  ? "text-emerald-700"
                                  : "text-amber-700"
                              }`}
                            >
                              {order.paymentStatus}
                            </span>
                          </p>

                          {order.paymentStatus === "PENDING" && (
                            <p className="mt-1 text-xs text-slate-500">
                              Confirm payment after all items are delivered.
                            </p>
                          )}
                        </div>

                        {needsCashConfirmation && (
                          <button
                            type="button"
                            onClick={() =>
                              requestCashConfirmation(Number(order.id))
                            }
                            disabled={
                              cashConfirmationInProgress ||
                              confirmingCashOrder !== null
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {cashConfirmationInProgress ? (
                              <>
                                <RefreshCw size={15} className="animate-spin" />
                                Confirming...
                              </>
                            ) : (
                              <>
                                <CheckCircle2 size={16} />
                                Confirm Cash Received
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}

                    {!isCashOnDelivery && !paymentConfirmed && (
                      <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-4">
                        <p className="text-sm font-semibold text-amber-800">
                          Payment not confirmed
                        </p>

                        <p className="mt-1 text-xs text-amber-700">
                          Fulfilment is disabled until online payment is
                          confirmed. Current status: {order.paymentStatus}.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 p-4 sm:p-6">
                    {order.items.map((item) => {
                      const itemStatus = item.status as SellerOrderItemStatus;
                      const transitions = allowedTransitions[itemStatus] ?? [];
                      const isUpdating = updatingItem === item.id;

                      const disabled =
                        isUpdating ||
                        transitions.length === 0 ||
                        !canFulfilOrder;

                      return (
                        <div
                          key={item.id}
                          className="flex flex-col gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-emerald-100 sm:p-4 lg:flex-row lg:items-center"
                        >
                          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
                            <Image
                              src={getImageUrl(item.product.imageUrl)}
                              alt={item.product.title}
                              fill
                              className="object-cover"
                              sizes="80px"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-bold text-slate-900">
                              {item.product.title}
                            </p>

                            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                              <span>Quantity: {item.quantity}</span>
                              <span className="text-slate-300">•</span>
                              <span className="font-semibold text-slate-700">
                                {formatCurrency(item.price)}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
                            <span
                              className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyles[itemStatus]}`}
                            >
                              <span
                                className={`h-2 w-2 rounded-full ${statusDots[itemStatus]}`}
                              />
                              {statusLabels[itemStatus]}
                            </span>

                            <div className="relative w-full sm:w-auto">
                              <Select
                                value={item.status}
                                disabled={disabled}
                                onValueChange={(value) =>
                                  void handleStatusChange(
                                    item.id,
                                    itemStatus,
                                    value as SellerOrderItemStatus,
                                    order.paymentMethod,
                                    order.paymentStatus,
                                  )
                                }
                              >
                                <SelectTrigger
                                  aria-label={`Update status for ${item.product.title}`}
                                  title={
                                    !canFulfilOrder
                                      ? "Online payment must be confirmed first."
                                      : undefined
                                  }
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 sm:w-auto"
                                >
                                  <SelectValue
                                    placeholder={
                                      isUpdating
                                        ? "Updating..."
                                        : !canFulfilOrder
                                          ? "Awaiting payment"
                                          : transitions.length === 0
                                            ? statusLabels[itemStatus]
                                            : "Update status"
                                    }
                                  />
                                </SelectTrigger>

                                <SelectContent>
                                  {transitions.length === 0 ? (
                                    <SelectItem value={item.status}>
                                      {statusLabels[itemStatus]}
                                    </SelectItem>
                                  ) : (
                                    transitions.map((status) => (
                                      <SelectItem key={status} value={status}>
                                        {statusLabels[status]}
                                      </SelectItem>
                                    ))
                                  )}
                                </SelectContent>
                              </Select>

                              {isUpdating ? (
                                <RefreshCw
                                  size={14}
                                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-emerald-600"
                                />
                              ) : (
                                <ChevronDown
                                  size={14}
                                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
