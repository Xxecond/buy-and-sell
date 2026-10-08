"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Store,
  Package,
  ShoppingBag,
  Clock,
  ArrowUpRight,
  ArrowRight,
  BarChart3,
  UserPlus,
  CircleDollarSign,
} from "lucide-react";
import { getSellerRequests } from "@/features/seller/services/seller";
import api from "@/lib/api";
type Stats = {
  totalUsers: number;
  totalSellers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number | string;
  pendingSellerRequests: number;
};
type Order = {
  id: number;
  status: string;
  totalPrice: number | string;
  createdAt: string;
  buyer?: {
    id: number;
    name: string;
  };
};
type SellerRequest = {
  id: number;
  userId: number;
  businessName: string;
  businessType: string;
  description: string;
  phone: string;
  address: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  user?: {
    id: number;
    name: string;
    email?: string;
    phone?: string;
    role?: string;
  };
};
export default function AdminOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [recentRequests, setRecentRequests] = useState<SellerRequest[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const loadOverview = async () => {
      try {
        const [statsResult, requestsResult, ordersResult] =
          await Promise.allSettled([
            api.get("/api/admin/stats"),
            getSellerRequests(),
            api.get("/api/admin/orders"),
          ]);
        // ------------------------------
        // ADMIN STATS
        // ------------------------------
        if (statsResult.status === "fulfilled") {
          const data = statsResult.value.data;
          setStats(data?.stats ?? data);
        }
        // ------------------------------
        // SELLER REQUESTS
        // ------------------------------
        if (requestsResult.status === "fulfilled") {
          const requests = Array.isArray(requestsResult.value)
            ? requestsResult.value
            : [];
          setRecentRequests(requests.slice(0, 5) as SellerRequest[]);
        }
        // ------------------------------
        // ORDERS
        // ------------------------------
        if (ordersResult.status === "fulfilled") {
          const data = ordersResult.value.data;
          const orders = Array.isArray(data) ? data : (data?.orders ?? []);
          setRecentOrders(orders.slice(0, 5) as Order[]);
        }
      } catch (error) {
        console.error("Failed to load admin overview:", error);
      } finally {
        setLoading(false);
      }
    };
    loadOverview();
  }, []);
  const formatCurrency = (value: number | string) => {
    return `₵${Number(value || 0).toLocaleString("en-GH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };
  const formatStatus = (status: string) => {
    return status
      .toLowerCase()
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };
  const getOrderStatusClass = (status: string) => {
    switch (status.toUpperCase()) {
      case "DELIVERED":
        return "bg-emerald-50 text-emerald-700";
      case "SHIPPED":
        return "bg-blue-50 text-blue-700";
      case "PROCESSING":
        return "bg-purple-50 text-purple-700";
      case "CANCELLED":
        return "bg-red-50 text-red-600";
      case "PENDING":
      default:
        return "bg-amber-50 text-amber-700";
    }
  };
  const getRequestStatusClass = (status: string) => {
    switch (status.toUpperCase()) {
      case "APPROVED":
        return "bg-emerald-50 text-emerald-700";
      case "REJECTED":
        return "bg-red-50 text-red-600";
      case "PENDING":
      default:
        return "bg-amber-50 text-amber-700";
    }
  };
  const pendingRequests = recentRequests.filter(
    (request) => request.status === "PENDING",
  ).length;
  const statCards = [
    {
      icon: Users,
      label: "Total Users",
      value: stats?.totalUsers ?? "—",
      description: "Registered accounts",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      icon: Store,
      label: "Total Sellers",
      value: stats?.totalSellers ?? "—",
      description: "Active sellers",
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
    },
    {
      icon: Package,
      label: "Total Products",
      value: stats?.totalProducts ?? "—",
      description: "Marketplace listings",
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
    },
    {
      icon: ShoppingBag,
      label: "Total Orders",
      value: stats?.totalOrders ?? "—",
      description: "Orders placed",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
    },
    {
      icon: CircleDollarSign,
      label: "Total Revenue",
      value:
        stats?.totalRevenue !== undefined
          ? formatCurrency(stats.totalRevenue)
          : "—",
      description: "Marketplace revenue",
      iconBg: "bg-teal-50",
      iconColor: "text-teal-700",
    },
    {
      icon: Clock,
      label: "Pending Requests",
      value: stats?.pendingSellerRequests ?? pendingRequests,
      description: "Awaiting review",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
    },
  ];
  return (
    <div className="min-h-full">
      {/* Page Header */}
      <section className="mb-7 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15">
                <BarChart3 size={17} className="text-emerald-400" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Admin Center
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              Overview
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Monitor your marketplace, manage activity, and keep track of
              what&apos;s happening across the platform.
            </p>
          </div>
          <div className="hidden shrink-0 sm:flex">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Platform Status
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="text-sm font-semibold text-white">
                  Marketplace Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      {loading ? (
        <>
          {/* Stats Skeleton */}
          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
                <div className="mt-5 h-7 w-20 animate-pulse rounded-lg bg-slate-100" />
                <div className="mt-2 h-3 w-24 animate-pulse rounded bg-slate-100" />
              </div>
            ))}
          </div>
          {/* Activity Skeleton */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                  <div className="h-5 w-36 animate-pulse rounded bg-slate-100" />
                </div>
                <div className="space-y-4 p-5 sm:p-6">
                  {Array.from({ length: 4 }).map((_, rowIndex) => (
                    <div
                      key={rowIndex}
                      className="flex items-center justify-between"
                    >
                      <div className="space-y-2">
                        <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
                        <div className="h-3 w-40 animate-pulse rounded bg-slate-100" />
                      </div>
                      <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Stats */}
          <section className="mb-8">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Platform Snapshot
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                  Marketplace Statistics
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6">
              {statCards.map(
                ({
                  icon: Icon,
                  label,
                  value,
                  description,
                  iconBg,
                  iconColor,
                }) => (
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
                      <ArrowUpRight
                        size={15}
                        className="text-slate-300 transition group-hover:text-emerald-500"
                      />
                    </div>
                    <p className="mt-5 truncate text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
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
          {/* Recent Activity */}
          <section>
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Live Activity
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                Recent Activity
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              {/* Recent Orders */}
              <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                      <ShoppingBag size={18} className="text-emerald-700" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                        Recent Orders
                      </h3>
                      <p className="text-xs text-slate-400">
                        Latest marketplace purchases
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-500">
                    {recentOrders.length}
                  </span>
                </div>
                {recentOrders.length === 0 ? (
                  <div className="px-5 py-12 text-center sm:px-6">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50">
                      <ShoppingBag size={24} className="text-slate-300" />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-slate-700">
                      No orders yet
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      New marketplace orders will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-50">
                    {recentOrders.map((order) => (
                      <div
                        key={order.id}
                        className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-slate-50/70 sm:px-6"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-700">
                            {order.buyer?.name?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              Order #{order.id}
                            </p>
                            <p className="mt-1 truncate text-xs text-slate-400">
                              {order.buyer?.name ?? "Unknown buyer"} ·{" "}
                              {new Date(order.createdAt).toLocaleDateString(
                                "en-GH",
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-bold text-slate-900">
                            {formatCurrency(order.totalPrice)}
                          </p>
                          <span
                            className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${getOrderStatusClass(
                              order.status,
                            )}`}
                          >
                            {formatStatus(order.status)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {recentOrders.length > 0 && (
                  <div className="border-t border-slate-100 px-5 py-3 sm:px-6">
                    <Link
                      href="/dashboard/admin/orders"
                      className="flex w-full items-center justify-center gap-1.5 py-1 text-xs font-bold text-emerald-700 transition hover:text-emerald-800"
                    >
                      View all orders
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                )}
              </div>
              {/* Recent Seller Applications */}
              <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50">
                      <UserPlus size={18} className="text-purple-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                        Seller Applications
                      </h3>
                      <p className="text-xs text-slate-400">
                        Latest seller requests
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-500">
                    {recentRequests.length}
                  </span>
                </div>
                {recentRequests.length === 0 ? (
                  <div className="px-5 py-12 text-center sm:px-6">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50">
                      <Store size={24} className="text-slate-300" />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-slate-700">
                      No applications yet
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      New seller applications will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-50">
                    {recentRequests.map((request) => (
                      <div
                        key={request.id}
                        className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-slate-50/70 sm:px-6"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-50 text-sm font-bold text-purple-600">
                            {request.businessName?.charAt(0)?.toUpperCase() ||
                              "S"}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              {request.businessName}
                            </p>
                            <p className="mt-1 truncate text-xs text-slate-400">
                              {request.user?.name ?? "Unknown user"} ·{" "}
                              {new Date(request.createdAt).toLocaleDateString(
                                "en-GH",
                              )}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${getRequestStatusClass(
                            request.status,
                          )}`}
                        >
                          {formatStatus(request.status)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {recentRequests.length > 0 && (
                  <div className="border-t border-slate-100 px-5 py-3 sm:px-6">
                    <Link
                      href="/dashboard/admin/seller-requests"
                      className="flex w-full items-center justify-center gap-1.5 py-1 text-xs font-bold text-emerald-700 transition hover:text-emerald-800"
                    >
                      Review applications
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
