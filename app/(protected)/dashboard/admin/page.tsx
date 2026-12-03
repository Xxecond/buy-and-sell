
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

import { useAdminOrders } from "@/features/admin/hooks/useAdminOrders";
import { useAdminStats } from "@/features/admin/hooks/useAdminStats";
import { useSellerRequests } from "@/features/seller/hooks/useSellerRequests";

import type { AdminStats } from "@/features/admin/services/admin";
import type { SellerRequest } from "@/features/seller/services/seller";

import HeaderCard from "@/components/cards/AdminHeroCard";
import Modal from "@/components/ui/Modal";

type Order = {
  id: number;
  status: string;
  totalPrice: number | string;
  buyer?: {
    name: string;
  };
};

export default function AdminOverviewPage() {
  const [showErrorModal, setShowErrorModal] = useState(false);

  const statsQuery = useAdminStats();
  const ordersQuery = useAdminOrders();
  const requestsQuery = useSellerRequests();

  const stats = statsQuery.data as AdminStats | undefined;

  const orders = (ordersQuery.data ?? []).slice(0, 5) as Order[];

  const requests = (requestsQuery.data ?? []).slice(0, 5);

  const error = statsQuery.error || ordersQuery.error || requestsQuery.error;

  useEffect(() => {
    if (error) setShowErrorModal(true);
  }, [error]);

  const formatCurrency = (value: number | string) =>
    `₵${Number(value || 0).toLocaleString("en-GH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatStatus = (status: string) =>
    status
      .toLowerCase()
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

  const statusClass = (status: string) => {
    const classes: Record<string, string> = {
      DELIVERED: "bg-emerald-50 text-emerald-700",
      APPROVED: "bg-emerald-50 text-emerald-700",
      SHIPPED: "bg-blue-50 text-blue-700",
      PROCESSING: "bg-purple-50 text-purple-700",
      CANCELLED: "bg-red-50 text-red-600",
      REJECTED: "bg-red-50 text-red-600",
      PENDING: "bg-amber-50 text-amber-700",
    };

    return classes[status.toUpperCase()] ?? "bg-slate-100 text-slate-600";
  };

  const statCards = [
    {
      icon: Users,
      label: "Users",
      value: stats?.totalUsers,
      color: "bg-blue-50 text-blue-600",
    },
    {
      icon: Store,
      label: "Sellers",
      value: stats?.totalSellers,
      color: "bg-purple-50 text-purple-600",
    },
    {
      icon: Package,
      label: "Products",
      value: stats?.totalProducts,
      color: "bg-orange-50 text-orange-600",
    },
    {
      icon: ShoppingBag,
      label: "Orders",
      value: stats?.totalOrders,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      icon: CircleDollarSign,
      label: "Revenue",
      value:
        stats?.totalRevenue !== undefined
          ? formatCurrency(stats.totalRevenue)
          : undefined,
      color: "bg-teal-50 text-teal-700",
    },
    {
      icon: Clock,
      label: "Pending Requests",
      value: stats?.pendingSellerRequests,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  const quickActions = [
    {
      title: "Users",
      description: "Manage accounts",
      href: "/dashboard/admin/users",
      icon: Users,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Orders",
      description: "Manage purchases",
      href: "/dashboard/admin/orders",
      icon: ShoppingBag,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Products",
      description: "Review listings",
      href: "/dashboard/admin/products",
      icon: Package,
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: "Seller Requests",
      description: "Review applications",
      href: "/dashboard/admin/seller-requests",
      icon: UserPlus,
      color: "bg-emerald-100 text-emerald-700",
    },
  ];

  return (
    <div className="min-h-full min-w-0">
      <HeaderCard
        icon={BarChart3}
        title="Overview"
        description="Marketplace overview and activity."
        rightContent={
          <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15 disabled:opacity-50">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="text-sm font-semibold text-white">Live</span>
          </div>
        }
      />

      {/* Statistics */}
      <section className="mb-8 grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {statCards.map(({ icon: Icon, label, value, color }) => (
          <div
            key={label}
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
              >
                <Icon size={20} />
              </div>

              <ArrowUpRight size={17} className="text-slate-400" />
            </div>

            <p className="mt-4 break-words text-xl font-bold text-slate-900">
              {statsQuery.isPending ? "..." : (value ?? "—")}
            </p>

            <p className="mt-1 text-sm font-medium text-slate-500">
              {label}
            </p>
          </div>
        ))}
      </section>

      {/* Recent Activity */}
      <section className="grid min-w-0 gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        {/* Recent Orders */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              Recent Orders
            </h2>

            <Link
              href="/dashboard/admin/orders"
              className="flex shrink-0 items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          {ordersQuery.isPending ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : orders.length > 0 ? (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">
                      #{order.id}
                    </p>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {order.buyer?.name ?? "Customer"}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-slate-900">
                      {formatCurrency(order.totalPrice)}
                    </p>

                    <span
                      className={`mt-1 inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${statusClass(order.status)}`}
                    >
                      {formatStatus(order.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-slate-500">
              No orders yet.
            </p>
          )}
        </div>

        {/* Seller Requests */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              Seller Requests
            </h2>

            <Link
              href="/dashboard/admin/seller-requests"
              className="flex shrink-0 items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          {requestsQuery.isPending ? (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : requests.length > 0 ? (
            <div className="space-y-3">
              {requests.map((request: SellerRequest) => (
                <div
                  key={request.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {request.businessName}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {request.user?.name ?? "Applicant"}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${statusClass(request.status)}`}
                  >
                    {request.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-slate-500">
              No seller requests.
            </p>
          )}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="mt-8 min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Quick Actions
        </h2>

        <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map(
            ({ title, description, href, icon: Icon, color }) => (
              <Link
                key={title}
                href={href}
                className="group min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-emerald-200 hover:bg-emerald-50"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${color}`}
                  >
                    <Icon size={18} />
                  </div>

                  <ArrowUpRight
                    size={16}
                    className="text-slate-400 group-hover:text-emerald-700"
                  />
                </div>

                <p className="mt-4 text-sm font-bold text-slate-900">
                  {title}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {description}
                </p>
              </Link>
            ),
          )}
        </div>
      </section>

      {/* Error Modal */}
      {showErrorModal && error && (
        <Modal
          message={
            error instanceof Error
              ? error.message
              : "Unable to load dashboard data."
          }
          singleButton={true}
          open={true}
          onConfirm={() => setShowErrorModal(false)}
        />
      )}
    </div>
  );
}
