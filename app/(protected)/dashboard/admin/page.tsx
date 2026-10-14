"use client";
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

import { useAdminOrders } from "@/features/admin/hooks/useAdminOrders";
import { useAdminStats } from "@/features/admin/hooks/useAdminStats";
import { useSellerRequests } from "@/features/seller/hooks/useSellerRequests";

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
  const { data: statsData, isLoading: statsLoading, error: statsError } = useAdminStats();
  const { data: recentOrders = [], isLoading: ordersLoading, error: ordersError } = useAdminOrders();
  const {
    data: recentRequests = [],
    isLoading: requestsLoading,
    error: requestsError,
  } = useSellerRequests();

  const stats = (statsData ?? null) as Stats | null;
  const loading = statsLoading || ordersLoading || requestsLoading;
  const recentOrdersList = (recentOrders ?? []).slice(0, 5) as Order[];
  const recentRequestsList = (recentRequests ?? []).slice(0, 5) as SellerRequest[];
  const error = statsError || ordersError || requestsError;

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
  const pendingRequests = recentRequestsList.filter(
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
              <div className="mt-2 flex items-center gap-3">
                <div className="flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="text-sm font-semibold text-white">
                  Live and healthy
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error ? (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Unable to load the admin overview. Please refresh and try again.
        </div>
      ) : null}

      <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {statCards.map(({ icon: Icon, label, value, description, iconBg, iconColor }) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}>
                <Icon className={iconColor} size={20} />
              </div>
              <ArrowUpRight size={18} className="text-slate-400" />
            </div>
            <p className="mt-4 text-2xl font-black tracking-tight text-slate-900">
              {value}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{label}</p>
            <p className="mt-1 text-xs text-slate-500">{description}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                Recent activity
              </p>
              <h2 className="mt-2 text-xl font-black text-slate-900">
                Recent Orders
              </h2>
            </div>
            <Link
              href="/dashboard/admin/orders"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, index) => (
                <div
                  key={index}
                  className="h-16 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : recentOrdersList.length > 0 ? (
            <div className="space-y-3">
              {recentOrdersList.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      #{order.id}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {order.buyer?.name ?? "Customer"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900">
                      {formatCurrency(order.totalPrice)}
                    </p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${getOrderStatusClass(order.status)}`}
                    >
                      {formatStatus(order.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No recent orders yet.</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                Queue
              </p>
              <h2 className="mt-2 text-xl font-black text-slate-900">
                Seller Requests
              </h2>
            </div>
            <Link
              href="/dashboard/admin/seller-requests"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
            >
              Review all
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, index) => (
                <div
                  key={index}
                  className="h-14 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : recentRequestsList.length > 0 ? (
            <div className="space-y-3">
              {recentRequestsList.map((request) => (
                <div
                  key={request.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {request.businessName}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {request.user?.name ?? "Applicant"}
                      </p>
                    </div>
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${getRequestStatusClass(request.status)}`}
                    >
                      {request.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No seller requests at the moment.</p>
          )}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Quick actions
            </p>
            <h2 className="mt-2 text-xl font-black text-slate-900">
              Manage the marketplace
            </h2>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Link
            href="/dashboard/admin/users"
            className="group rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-200 hover:bg-emerald-50"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                <Users size={18} />
              </div>
              <ArrowUpRight size={16} className="text-slate-400 group-hover:text-emerald-700" />
            </div>
            <p className="mt-4 text-base font-bold text-slate-900">Users</p>
            <p className="mt-1 text-xs text-slate-500">View and manage accounts</p>
          </Link>

          <Link
            href="/dashboard/admin/orders"
            className="group rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-200 hover:bg-emerald-50"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                <ShoppingBag size={18} />
              </div>
              <ArrowUpRight size={16} className="text-slate-400 group-hover:text-emerald-700" />
            </div>
            <p className="mt-4 text-base font-bold text-slate-900">Orders</p>
            <p className="mt-1 text-xs text-slate-500">Monitor purchases and fulfillment</p>
          </Link>

          <Link
            href="/dashboard/admin/products"
            className="group rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-200 hover:bg-emerald-50"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <Package size={18} />
              </div>
              <ArrowUpRight size={16} className="text-slate-400 group-hover:text-emerald-700" />
            </div>
            <p className="mt-4 text-base font-bold text-slate-900">Products</p>
            <p className="mt-1 text-xs text-slate-500">Review catalog listings</p>
          </Link>

          <Link
            href="/dashboard/admin/seller-requests"
            className="group rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-200 hover:bg-emerald-50"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <UserPlus size={18} />
              </div>
              <ArrowUpRight size={16} className="text-slate-400 group-hover:text-emerald-700" />
            </div>
            <p className="mt-4 text-base font-bold text-slate-900">Seller Requests</p>
            <p className="mt-1 text-xs text-slate-500">Approve or reject applicants</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
