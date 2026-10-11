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
  BarChart3,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { getAdminOrders } from "@/features/order/services/adminOrder";

type OrderItem = {
  id: number;
  quantity: number;
  price: number | string;
  status?: string;
  product?: {
    title?: string;
    seller?: {
      name?: string;
    };
  };
};

type AdminOrder = {
  id: number;
  status: string;
  paymentStatus?: string;
  paymentMethod?: string;
  totalPrice: number | string;
  shippingFee?: number | string;
  createdAt?: string;
  recipientName?: string;
  phone?: string;
  address?: string;
  city?: string;
  region?: string;
  buyer?: {
    id: number;
    name: string;
    email?: string;
  };
  items?: OrderItem[];
};

const getStatusStyle = (status?: string) => {
  switch (status?.toUpperCase()) {
    case "DELIVERED":
      return "border-emerald-100 bg-emerald-50 text-emerald-700";

    case "SHIPPED":
      return "border-blue-100 bg-blue-50 text-blue-700";

    case "PROCESSING":
      return "border-purple-100 bg-purple-50 text-purple-700";

    case "CANCELLED":
      return "border-red-100 bg-red-50 text-red-700";

    case "PAID":
      return "border-emerald-100 bg-emerald-50 text-emerald-700";

    case "PENDING":
      return "border-amber-100 bg-amber-50 text-amber-700";

    case "FAILED":
      return "border-red-100 bg-red-50 text-red-700";

    default:
      return "border-slate-100 bg-slate-50 text-slate-600";
  }
};

const formatStatus = (status?: string) => {
  if (!status) return "Unknown";

  return status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatCurrency = (value: number | string | undefined) => {
  return `GH₵ ${Number(value || 0).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (date?: string) => {
  if (!date) return "Date unavailable";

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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminOrders();

      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load admin orders:", err);
      setError("Unable to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const totalRevenue = orders.reduce(
    (total, order) => total + Number(order.totalPrice || 0),
    0,
  );

  const paidOrders = orders.filter(
    (order) => order.paymentStatus?.toUpperCase() === "PAID",
  ).length;

  const pendingOrders = orders.filter(
    (order) => order.status?.toUpperCase() === "PENDING",
  ).length;

  const statCards = [
    {
      icon: ShoppingBag,
      label: "Total Orders",
      value: orders.length,
      description: "Marketplace purchases",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      icon: CircleDollarIcon,
      label: "Order Value",
      value: formatCurrency(totalRevenue),
      description: "Combined order totals",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
    },
    {
      icon: CheckCircle2,
      label: "Paid Orders",
      value: paidOrders,
      description: "Successfully paid orders",
      iconBg: "bg-teal-50",
      iconColor: "text-teal-700",
    },
    {
      icon: ClockIcon,
      label: "Pending Orders",
      value: pendingOrders,
      description: "Awaiting order processing",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
    },
  ];

  if (loading) {
    return (
      <main className="min-h-full">
        <section className="mb-7 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-7 shadow-sm sm:px-7 sm:py-8 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 animate-pulse rounded-xl bg-white/10" />

            <div className="space-y-3">
              <div className="h-3 w-28 animate-pulse rounded bg-white/10" />
              <div className="h-7 w-36 animate-pulse rounded bg-white/10" />
              <div className="h-4 w-64 max-w-full animate-pulse rounded bg-white/10" />
            </div>
          </div>
        </section>

        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
              <div className="mt-5 h-7 w-24 animate-pulse rounded bg-slate-100" />
              <div className="mt-2 h-3 w-28 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
            >
              <div className="animate-pulse space-y-4">
                <div className="h-5 w-36 rounded bg-slate-100" />
                <div className="h-4 w-52 rounded bg-slate-100" />
                <div className="h-24 rounded-xl bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-full">
      {/* Page Header */}
      <section className="mb-7 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15">
                <ClipboardList size={17} className="text-emerald-400" />
              </div>

              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Admin Center
              </span>
            </div>

            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              Orders
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Monitor customer orders, payments, deliveries, and seller activity
              across your marketplace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Total Orders
              </p>

              <p className="mt-1 text-xl font-black text-white">
                {orders.length}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadOrders()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>
      </section>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={19} className="shrink-0" />
          <p className="flex-1">{error}</p>

          <button
            type="button"
            onClick={() => void loadOrders()}
            className="shrink-0 font-bold text-red-700 underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="mb-8">
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Platform Snapshot
          </p>

          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
            Order Statistics
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {statCards.map(
            ({ icon: Icon, label, value, description, iconBg, iconColor }) => (
              <div
                key={label}
                className="group rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
                  >
                    <Icon size={18} className={iconColor} />
                  </div>

                  <BarChart3
                    size={15}
                    className="text-slate-300 transition group-hover:text-emerald-500"
                  />
                </div>

                <p className="mt-5 break-words text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                  {value}
                </p>

                <p className="mt-1 text-xs font-semibold text-slate-700">
                  {label}
                </p>

                <p className="mt-0.5 text-[11px] text-slate-400">
                  {description}
                </p>
              </div>
            ),
          )}
        </div>
      </section>

      {/* Orders List */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Marketplace Activity
          </p>

          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
            All Orders
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Review order details, payment status, delivery information, and
            purchased products.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm sm:py-20">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-50">
              <Package size={30} className="text-slate-300" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900">
              No orders found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Orders placed by customers will appear here once they start making
              purchases.
            </p>

            <button
              type="button"
              onClick={() => void loadOrders()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <RefreshCw size={16} />
              Refresh orders
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const totalUnits =
                order.items?.reduce(
                  (total, item) => total + Number(item.quantity || 0),
                  0,
                ) || 0;

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:border-slate-200 hover:shadow-md"
                >
                  {/* Order Header */}
                  <div className="border-b border-slate-100 p-5 sm:p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                            <Package size={19} className="text-emerald-700" />
                          </div>

                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                              Order
                            </p>

                            <h3 className="text-lg font-black text-slate-900">
                              #{order.id}
                            </h3>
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
                              <span>{formatDate(order.createdAt)}</span>
                            </div>
                          )}
                        </div>
                      </div>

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
                          {formatCurrency(order.totalPrice)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Main Content */}
                  <div className="grid lg:grid-cols-[1fr_1.5fr]">
                    {/* Delivery Information */}
                    <section className="border-b border-slate-100 p-5 sm:p-6 lg:border-b-0 lg:border-r">
                      <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
                          <Truck size={17} className="text-emerald-700" />
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-900">
                            Delivery Information
                          </h4>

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

                            <p className="mt-0.5 break-words font-semibold text-slate-800">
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

                    {/* Order Items */}
                    <section className="p-5 sm:p-6">
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100">
                            <ShoppingBag size={17} className="text-slate-600" />
                          </div>

                          <div>
                            <h4 className="font-bold text-slate-900">
                              Order Items
                            </h4>

                            <p className="text-xs text-slate-400">
                              Products included in this order
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-full bg-slate-50 px-3 py-1 text-xs font-bold text-slate-500">
                          {order.items?.length || 0}{" "}
                          {order.items?.length === 1 ? "item" : "items"}
                        </span>
                      </div>

                      {!order.items?.length ? (
                        <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">
                          <Package
                            size={24}
                            className="mx-auto text-slate-300"
                          />

                          <p className="mt-2 text-sm text-slate-500">
                            No items available for this order.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {order.items.map((item) => (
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
                                      <p className="break-words font-bold text-slate-800">
                                        {item.product?.title ||
                                          "Unknown product"}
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

                                  <div className="mt-3 flex flex-wrap items-center gap-2 sm:pl-[52px]">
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
                                      {formatCurrency(item.price)}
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
                                      {formatCurrency(
                                        Number(item.price || 0) *
                                          Number(item.quantity || 0),
                                      )}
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

                  {/* Order Footer */}
                  <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Package size={16} className="text-slate-400" />

                      <span>
                        {totalUnits}{" "}
                        {totalUnits === 1 ? "total unit" : "total units"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-5 sm:justify-end">
                      {order.shippingFee !== undefined && (
                        <div className="text-right">
                          <p className="text-xs text-slate-400">Shipping</p>

                          <p className="text-sm font-semibold text-slate-700">
                            {formatCurrency(order.shippingFee)}
                          </p>
                        </div>
                      )}

                      <div className="text-right">
                        <p className="text-xs font-medium text-slate-400">
                          Order Total
                        </p>

                        <p className="text-lg font-black text-emerald-700">
                          {formatCurrency(order.totalPrice)}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

function CircleDollarIcon({
  size,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return <CreditCard size={size} className={className} />;
}

function ClockIcon({ size, className }: { size?: number; className?: string }) {
  return <CalendarDays size={size} className={className} />;
}
