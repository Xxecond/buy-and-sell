"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Store,
  Package,
  ShoppingBag,
  TrendingUp,
  Clock,
} from "lucide-react";

import {
  getAdminStats,
  getAdminSellerRequests,
} from "@/features/auth/services/auth";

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
  status: string;
  createdAt: string;
  user?: {
    id: number;
    name: string;
  };
  businessName: string;
};

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [recentRequests, setRecentRequests] = useState<SellerRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const [statsRes, requestsRes, ordersRes] = await Promise.allSettled([
          getAdminStats(),
          getAdminSellerRequests(),
          api.get("/api/admin/orders"),
        ]);

        if (statsRes.status === "fulfilled") {
          setStats(statsRes.value);
        }

        if (requestsRes.status === "fulfilled") {
          const requests = Array.isArray(requestsRes.value)
            ? requestsRes.value
            : (requestsRes.value?.requests ?? []);

          setRecentRequests(requests.slice(0, 5));
        }

        if (ordersRes.status === "fulfilled") {
          const data = ordersRes.value.data;

          const orders = Array.isArray(data) ? data : (data?.orders ?? []);

          setRecentOrders(orders.slice(0, 5));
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
        return "bg-green-100 text-green-700";

      case "SHIPPED":
        return "bg-blue-100 text-blue-700";

      case "PROCESSING":
        return "bg-purple-100 text-purple-700";

      case "CANCELLED":
        return "bg-red-100 text-red-700";

      case "PENDING":
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const getRequestStatusClass = (status: string) => {
    switch (status.toUpperCase()) {
      case "APPROVED":
        return "bg-green-100 text-green-700";

      case "REJECTED":
        return "bg-red-100 text-red-600";

      case "PENDING":
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const statCards = [
    {
      icon: Users,
      label: "Total Users",
      value: stats?.totalUsers ?? "—",
      color: "bg-blue-100 text-blue-700",
    },
    {
      icon: Store,
      label: "Total Sellers",
      value: stats?.totalSellers ?? "—",
      color: "bg-purple-100 text-purple-700",
    },
    {
      icon: Package,
      label: "Total Products",
      value: stats?.totalProducts ?? "—",
      color: "bg-orange-100 text-orange-700",
    },
    {
      icon: ShoppingBag,
      label: "Total Orders",
      value: stats?.totalOrders ?? "—",
      color: "bg-emerald-100 text-emerald-700",
    },
    {
      icon: TrendingUp,
      label: "Total Revenue",
      value:
        stats?.totalRevenue !== undefined
          ? formatCurrency(stats.totalRevenue)
          : "—",
      color: "bg-green-100 text-green-700",
    },
    {
      icon: Clock,
      label: "Pending Requests",
      value: stats?.pendingSellerRequests ?? "—",
      color: "bg-yellow-100 text-yellow-700",
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Overview</h1>

        <p className="mt-1 text-sm text-gray-500">
          Here's what's happening across your marketplace.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {statCards.map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="rounded-2xl bg-white p-5 shadow-sm">
                <div
                  className={`mb-3 flex h-10 w-10 items-center justify-center rounded-full ${color}`}
                >
                  <Icon size={18} />
                </div>

                <p className="text-2xl font-bold text-gray-900">{value}</p>

                <p className="mt-1 text-xs text-gray-500">{label}</p>
              </div>
            ))}
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Recent Orders */}
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="border-b border-gray-100 px-6 py-4">
                <h2 className="font-bold text-gray-900">Recent Orders</h2>
              </div>

              {recentOrders.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-400">
                  No orders yet
                </p>
              ) : (
                <div className="divide-y divide-gray-50">
                  {recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between px-6 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800">
                          Order #{order.id}
                        </p>

                        <p className="mt-1 truncate text-xs text-gray-400">
                          {order.buyer?.name ?? "Unknown buyer"} ·{" "}
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-GH",
                          )}
                        </p>
                      </div>

                      <div className="ml-4 text-right">
                        <p className="text-sm font-bold text-gray-900">
                          {formatCurrency(order.totalPrice)}
                        </p>

                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs capitalize ${getOrderStatusClass(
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
            </div>

            {/* Recent Seller Applications */}
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="border-b border-gray-100 px-6 py-4">
                <h2 className="font-bold text-gray-900">
                  Recent Seller Applications
                </h2>
              </div>

              {recentRequests.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-400">
                  No applications yet
                </p>
              ) : (
                <div className="divide-y divide-gray-50">
                  {recentRequests.map((request) => (
                    <div
                      key={request.id}
                      className="flex items-center justify-between px-6 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-800">
                          {request.businessName}
                        </p>

                        <p className="mt-1 truncate text-xs text-gray-400">
                          {request.user?.name ?? "Unknown user"} ·{" "}
                          {new Date(request.createdAt).toLocaleDateString(
                            "en-GH",
                          )}
                        </p>
                      </div>

                      <span
                        className={`ml-4 rounded-full px-2 py-0.5 text-xs font-medium ${getRequestStatusClass(
                          request.status,
                        )}`}
                      >
                        {formatStatus(request.status)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
