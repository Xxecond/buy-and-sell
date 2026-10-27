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
  X,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import SellerHeroCard from "@/components/cards/sellerHeroCard";
import {
  useSellerOrders,
  type SellerOrder,
  type SellerOrderItemStatus,
} from "@/features/order/hooks/useSellerOrders";
import {
  updateSellerOrderItemStatus,
  confirmCashCollection,
} from "@/features/order/services/order";
import { queryKeys } from "@/lib/react-query/queryKeys";
import { getImageUrl } from "@/lib/imageUrl";

type OrderItemStatus = SellerOrderItemStatus;
type OrderFilter = "ALL" | OrderItemStatus;

const statusLabels: Record<OrderItemStatus, string> = {
  PENDING: "Pending",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const statusStyles: Record<OrderItemStatus, string> = {
  PENDING: "border-amber-100 bg-amber-50 text-amber-700",
  PROCESSING: "border-blue-100 bg-blue-50 text-blue-700",
  SHIPPED: "border-violet-100 bg-violet-50 text-violet-700",
  DELIVERED: "border-emerald-100 bg-emerald-50 text-emerald-700",
  CANCELLED: "border-red-100 bg-red-50 text-red-700",
};

const statusDots: Record<OrderItemStatus, string> = {
  PENDING: "bg-amber-500",
  PROCESSING: "bg-blue-500",
  SHIPPED: "bg-violet-500",
  DELIVERED: "bg-emerald-500",
  CANCELLED: "bg-red-500",
};

const allowedTransitions: Record<OrderItemStatus, OrderItemStatus[]> = {
  PENDING: ["PROCESSING"],
  PROCESSING: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const formatCurrency = (value: string | number) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return String(value);
  }

  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (date: string | Date) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-GH", {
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
  const queryClient = useQueryClient();

  const {
    data: orders = [],
    isLoading: loading,
    error,
    isFetching,
    refetch,
  } = useSellerOrders();

  const [updatingItem, setUpdatingItem] = useState<number | null>(null);
  const [confirmingCashOrder, setConfirmingCashOrder] = useState<number | null>(
    null,
  );
  const [filter, setFilter] = useState<OrderFilter>("ALL");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const refreshOrders = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const result = await refetch();

      if (result.error) {
        setErrorMessage("Unable to refresh your orders. Please try again.");
      }
    } catch {
      setErrorMessage("Unable to refresh your orders. Please try again.");
    }
  };

  const updateStatus = async (
    itemId: number,
    status: SellerOrderItemStatus,
  ) => {
    try {
      setUpdatingItem(itemId);
      setErrorMessage("");
      setSuccessMessage("");

      await updateSellerOrderItemStatus(itemId, status);

      await queryClient.invalidateQueries({
        queryKey: queryKeys.orders.seller,
        exact: true,
      });

      setSuccessMessage(
        `Order item updated to ${statusLabels[status].toLowerCase()}.`,
      );
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setUpdatingItem(null);
    }
  };

  const handleConfirmCashCollection = async (orderId: number) => {
    try {
      setConfirmingCashOrder(orderId);
      setErrorMessage("");
      setSuccessMessage("");

      await confirmCashCollection(orderId);

      await queryClient.invalidateQueries({
        queryKey: queryKeys.orders.seller,
        exact: true,
      });

      setSuccessMessage(`Cash collection confirmed for order #${orderId}.`);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setConfirmingCashOrder(null);
    }
  };

  const handleStatusChange = async (
    itemId: number,
    currentStatus: OrderItemStatus,
    nextStatus: SellerOrderItemStatus,
    paymentMethod: SellerOrder["paymentMethod"],
    paymentStatus: SellerOrder["paymentStatus"],
  ) => {
    if (currentStatus === nextStatus) return;

    if (!allowedTransitions[currentStatus].includes(nextStatus)) {
      setErrorMessage(
        `You cannot change ${statusLabels[currentStatus].toLowerCase()} orders to ${statusLabels[nextStatus].toLowerCase()}.`,
      );
      return;
    }

    const isCashOnDelivery = paymentMethod === "CASH_ON_DELIVERY";

    if (paymentStatus !== "PAID" && !isCashOnDelivery) {
      setErrorMessage(
        "This order cannot be processed until payment is confirmed.",
      );
      return;
    }

    await updateStatus(itemId, nextStatus);
  };

  const filteredOrders = useMemo(() => {
    if (filter === "ALL") {
      return orders;
    }

    return orders
      .map((order) => ({
        ...order,
        items: order.items.filter((item) => item.status === filter),
      }))
      .filter((order) => order.items.length > 0);
  }, [orders, filter]);

  const counts = useMemo(() => {
    const allItems = orders.flatMap((order) => order.items);

    return {
      ALL: allItems.length,
      PENDING: allItems.filter((item) => item.status === "PENDING").length,
      PROCESSING: allItems.filter((item) => item.status === "PROCESSING")
        .length,
      SHIPPED: allItems.filter((item) => item.status === "SHIPPED").length,
      DELIVERED: allItems.filter((item) => item.status === "DELIVERED").length,
      CANCELLED: allItems.filter((item) => item.status === "CANCELLED").length,
    };
  }, [orders]);

  if (loading) {
    return (
      <main className="min-h-[60vh]">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="animate-pulse rounded-2xl bg-slate-200 p-8">
            <div className="h-4 w-32 rounded bg-slate-300" />
            <div className="mt-4 h-8 w-56 rounded bg-slate-300" />
            <div className="mt-3 h-4 max-w-md rounded bg-slate-300" />
          </div>

          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6"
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
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50">
            <AlertCircle className="h-6 w-6 text-red-600" />
          </div>

          <h1 className="mt-5 text-xl font-bold text-slate-900">
            Unable to load your orders
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            We couldn&apos;t retrieve your orders right now. Please check your
            connection and try again.
          </p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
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
      <div className="mx-auto max-w-7xl">
        <SellerHeroCard
          eyebrow="Order Management"
          title="Orders Received"
          description="Track customer purchases, manage fulfilment, and keep every order moving towards delivery."
          icon={ShoppingBag}
          rightContent={
            <button
              type="button"
              onClick={() => void refreshOrders()}
              disabled={isFetching}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={isFetching ? "animate-spin" : ""}
              />
              {isFetching ? "Refreshing..." : "Refresh orders"}
            </button>
          }
        />

        {(errorMessage || successMessage) && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-6 flex items-start gap-3 rounded-xl border p-4 ${
              errorMessage
                ? "border-red-100 bg-red-50 text-red-700"
                : "border-emerald-100 bg-emerald-50 text-emerald-800"
            }`}
          >
            {errorMessage ? (
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
            ) : (
              <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            )}

            <p className="flex-1 text-sm font-medium">
              {errorMessage || successMessage}
            </p>

            <button
              type="button"
              onClick={() => {
                setErrorMessage("");
                setSuccessMessage("");
              }}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-md p-1 opacity-70 transition hover:opacity-100"
            >
              <X size={16} />
            </button>
          </div>
        )}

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
          <section className="rounded-2xl border border-dashed border-emerald-200 bg-white px-6 py-14 text-center shadow-sm sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
              <ShoppingBag size={30} className="text-emerald-600" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              No orders yet
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              When customers purchase your products, their orders will appear
              here.
            </p>

            <Link
              href="/dashboard/seller/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              View My Products
              <ArrowRight size={16} />
            </Link>
          </section>
        ) : filteredOrders.length === 0 ? (
          <section className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
            <Package size={36} className="mx-auto text-slate-300" />

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              No{" "}
              {filter === "ALL" ? "" : statusLabels[filter].toLowerCase() + " "}
              orders found
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              There are no orders matching your selected filter.
            </p>

            <button
              type="button"
              onClick={() => setFilter("ALL")}
              className="mt-5 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
            >
              View all orders
            </button>
          </section>
        ) : (
          <section className="space-y-5">
            {filteredOrders.map((order: SellerOrder) => {
              const isCashOnDelivery =
                order.paymentMethod === "CASH_ON_DELIVERY";

              const isOnlineOrder = !isCashOnDelivery;

              const paymentConfirmed = order.paymentStatus === "PAID";

              const canFulfilOrder = !isOnlineOrder || paymentConfirmed;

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
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
                >
                  <div className="border-b border-slate-100 bg-white px-5 py-5 sm:px-6">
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
                          <span className="inline-flex min-w-0 items-center gap-1.5">
                            <User
                              size={15}
                              className="shrink-0 text-emerald-600"
                            />

                            <span className="break-words">
                              {order.recipientName}
                            </span>
                          </span>

                          <a
                            href={`tel:${order.phone}`}
                            className="inline-flex items-center gap-1.5 transition hover:text-emerald-700"
                          >
                            <Phone
                              size={14}
                              className="shrink-0 text-emerald-600"
                            />
                            {order.phone}
                          </a>
                        </div>
                      </div>

                      <div className="inline-flex max-w-full items-center gap-2 self-start rounded-xl border border-emerald-100 bg-emerald-50/50 px-3 py-2 text-xs font-medium text-slate-600 sm:text-sm lg:self-center">
                        <MapPin
                          size={15}
                          className="shrink-0 text-emerald-700"
                        />

                        <span className="break-words">
                          {order.city || order.region || "Address available"}
                        </span>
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
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                              Confirm cash only after every item in this order
                              has been delivered.
                            </p>
                          )}
                        </div>

                        {needsCashConfirmation && (
                          <button
                            type="button"
                            onClick={() =>
                              void handleConfirmCashCollection(Number(order.id))
                            }
                            disabled={
                              cashConfirmationInProgress ||
                              confirmingCashOrder !== null
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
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

                    {isOnlineOrder && !paymentConfirmed && (
                      <div
                        role="status"
                        className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-4"
                      >
                        <p className="text-sm font-semibold text-amber-800">
                          Payment not confirmed
                        </p>
                        <p className="mt-1 text-xs leading-5 text-amber-700">
                          Fulfilment actions are disabled until online payment
                          is confirmed. Current status: {order.paymentStatus}.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 p-4 sm:p-6">
                    {order.items.map((item) => {
                      const itemStatus = item.status as OrderItemStatus;
                      const transitions = allowedTransitions[itemStatus] ?? [];
                      const isUpdating = updatingItem === item.id;

                      const statusActionDisabled =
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
                            <p className="break-words text-sm font-bold leading-5 text-slate-900">
                              {item.product.title}
                            </p>

                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                              <span>Quantity: {item.quantity}</span>

                              <span className="text-slate-300">•</span>

                              <span className="font-semibold text-slate-700">
                                {formatCurrency(item.price)}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
                            <span
                              className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                                statusStyles[itemStatus] ||
                                "border-slate-200 bg-slate-100 text-slate-600"
                              }`}
                            >
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  statusDots[itemStatus] || "bg-slate-400"
                                }`}
                              />

                              {statusLabels[itemStatus] || itemStatus}
                            </span>

                            <div className="relative w-full sm:w-auto">
                              <select
                                aria-label={`Update status for ${item.product.title}`}
                                value={item.status}
                                disabled={statusActionDisabled}
                                title={
                                  !canFulfilOrder
                                    ? "Online payment must be confirmed before fulfilment."
                                    : undefined
                                }
                                onChange={(event) =>
                                  void handleStatusChange(
                                    item.id,
                                    itemStatus,
                                    event.target.value as SellerOrderItemStatus,
                                    order.paymentMethod,
                                    order.paymentStatus,
                                  )
                                }
                                className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-9 text-xs font-semibold text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 sm:w-auto"
                              >
                                <option value={item.status}>
                                  {isUpdating
                                    ? "Updating..."
                                    : !canFulfilOrder
                                      ? "Awaiting payment"
                                      : transitions.length === 0
                                        ? statusLabels[itemStatus]
                                        : "Update status"}
                                </option>

                                {transitions.map((status) => (
                                  <option key={status} value={status}>
                                    {statusLabels[status]}
                                  </option>
                                ))}
                              </select>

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
