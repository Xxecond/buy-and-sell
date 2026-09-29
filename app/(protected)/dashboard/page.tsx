"use client";
import { useEffect, useState } from "react";
import {
  Package,
  User,
  Heart,
  MapPin,
  CreditCard,
  Headphones,
  Store,
  Clock,
  CheckCircle,
  XCircle,
  Shield,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth/authContext";
import { getSellerRequest } from "@/features/auth/services/auth";
import { getMyOrders } from "@/features/order/services/order";
import { Button } from "@/components/ui";
import api from "@/lib/api";
type Order = {
  id: number;
  createdAt: string;
  status: string;
  totalPrice: number | string;
  items: {
    quantity: number;
  }[];
};

type SellerRequestStatus = "PENDING" | "APPROVED" | "REJECTED" | null;
const quickActions = [
  {
    icon: Package,
    label: "My Orders",
    href: "/orders",
    desc: "Track your orders",
  },
  {
    icon: Heart,
    label: "Wishlist",
    href: "/wishlist",
    desc: "Saved items",
  },
  {
    icon: MapPin,
    label: "Addresses",
    href: "/profile/addresses",
    desc: "Manage delivery addresses",
  },
  {
    icon: CreditCard,
    label: "Payment Methods",
    href: "/profile/payments",
    desc: "Saved cards & methods",
  },
  {
    icon: User,
    label: "Profile Settings",
    href: "/profile",
    desc: "Update your information",
  },
  {
    icon: Headphones,
    label: "Support",
    href: "/support",
    desc: "Get help",
  },
];

export default function DashboardPage(){
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] || "User";
  const [orders, setOrders] = useState<Order[]>([]);
  const [sellerStatus, setSellerStatus] = useState<SellerRequestStatus>(null);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingSellerRequest, setLoadingSellerRequest] = useState(true);
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await getMyOrders()
        const data = response.data?.orders ?? response.data ?? [];
        setOrders(data.slice(0, 3));
      } catch (error) {
        console.error("Failed to fetch orders:", error);
      } finally {
        setLoadingOrders(false);
      }
    };
    fetchOrders();
  }, []);
  useEffect(() => {
    const fetchSellerRequest = async () => {
      // Sellers and admins don't need a seller application lookup.
      if (user?.role === "SELLER" || user?.role === "ADMIN") {
        setLoadingSellerRequest(false);
        return;
      }
      try {
        const data = await getSellerRequest();
        setSellerStatus(data?.status ?? null);
      } catch (error) {
        console.error("Failed to fetch seller request:", error);
      } finally {
        setLoadingSellerRequest(false);
      }
    };
    if (user) {
      fetchSellerRequest();
    }
  }, [user]);
  const totalSpent = orders.reduce(
    (sum, order) => sum + Number(order.totalPrice || 0),
    0,
  );
  const totalItems = orders.reduce(
    (sum, order) =>
      sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  );

  return (
    <div className="px-4 py-6 lg:px-20">
      {/* Welcome */}
      <div className="mb-8 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 p-6 lg:p-8">
        <p className="mb-2 text-sm font-medium text-emerald-700">My Account</p>
        <h1 className="mb-2 text-2xl font-bold text-gray-800 lg:text-3xl">
          Welcome back, {firstName}! 👋
        </h1>
        <p className="max-w-2xl text-gray-600">
          Manage your orders, profile, saved items, and shopping preferences
          from your account dashboard.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Quick Actions */}
          <section className="mb-8">
            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-800">Quick Actions</h2>
              <p className="mt-1 text-sm text-gray-500">
                Quickly access the things you use most.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {quickActions.map(({ icon: Icon, label, href, desc }) => (
                <Link
                  key={href}
                  href={href}
                  className="group rounded-2xl border border-gray-100 bg-white p-4 text-center transition hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-md"
                >
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 transition group-hover:bg-emerald-100">
                    <Icon size={23} className="text-emerald-700" />
                  </div>
                  <h3 className="mb-1 text-sm font-semibold text-gray-800">
                    {label}
                  </h3>
                  <p className="text-xs text-gray-500">{desc}</p>
                </Link>
              ))}
            </div>
          </section>
          {/* Recent Orders */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Recent Orders
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Your latest purchases.
                </p>
              </div>
              <Link
                href="/orders"
                className="text-sm font-medium text-emerald-700 hover:underline"
              >
                View All
              </Link>
            </div>
            {loadingOrders ? (
              <div className="flex justify-center py-10">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
              </div>
            ) : orders.length === 0 ? (
              <div className="py-10 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-50">
                  <Package size={30} className="text-gray-300" />
                </div>
                <h3 className="mb-1 font-semibold text-gray-800">
                  No orders yet
                </h3>
                <p className="mb-5 text-sm text-gray-500">
                  Your recent purchases will appear here.
                </p>
                <Link href="/shop/products">
                  <Button variant="special">Start Shopping</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <Link
                    href={`/orders/${order.id}`}
                    key={order.id}
                    className="flex items-center justify-between rounded-xl border border-gray-100 p-4 transition hover:bg-gray-50"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-800">
                        Order #{order.id}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">
                        ₵{Number(order.totalPrice || 0).toLocaleString()}
                      </p>
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-1 text-xs font-medium ${
                          order.status === "DELIVERED"
                            ? "bg-green-100 text-green-700"
                            : order.status === "CANCELLED"
                              ? "bg-red-100 text-red-700"
                              : order.status === "SHIPPED"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {order.status.toLowerCase().replace("_", " ")}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Account Info */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold text-gray-800">Account Info</h3>
              <Link
                href="/profile"
                className="text-xs font-medium text-emerald-700 hover:underline"
              >
                Edit
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                <span className="font-bold text-emerald-700">
                  {firstName[0]?.toUpperCase()}
                </span>
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-800">
                  {user?.name}
                </p>
                <p className="truncate text-sm text-gray-500">{user?.email}</p>
              </div>
            </div>
            <Link href="/profile">
              <Button variant="special" className="mt-5 w-full">
                Manage Profile
              </Button>
            </Link>
          </section>
          {/* Stats */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="mb-4 font-bold text-gray-800">Your Activity</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Recent Orders</span>
                <span className="font-bold text-gray-800">{orders.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Recent Spending</span>
                <span className="font-bold text-gray-800">
                  ₵{totalSpent.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Items Ordered</span>
                <span className="font-bold text-gray-800">{totalItems}</span>
              </div>
            </div>
            <p className="mt-4 text-xs text-gray-400">
              Based on your recent orders.
            </p>
          </section>
          {/* Admin */}
          {user?.role === "ADMIN" && (
            <section className="rounded-2xl bg-gray-900 p-6 text-white">
              <div className="mb-3 flex items-center gap-2">
                <Shield size={20} className="text-emerald-400" />
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                  Platform Management
                </p>
              </div>
              <h3 className="mb-1 text-lg font-bold">Admin Account</h3>
              <p className="mb-4 text-sm text-gray-400">
                Manage users, sellers, products, and platform activity.
              </p>
              <Link
                href="/admin"
                className="block w-full rounded-xl bg-emerald-600 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Go to Admin Panel
              </Link>
            </section>
          )}
          {/* Seller */}
          {user?.role === "SELLER" && (
            <section className="rounded-2xl bg-emerald-700 p-6 text-white">
              <div className="mb-3 flex items-center gap-2">
                <Store size={20} />
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-200">
                  Seller Center
                </p>
              </div>
              <h3 className="mb-1 text-lg font-bold">Seller Account</h3>
              <p className="mb-4 text-sm text-emerald-100">
                Manage your products and seller activity.
              </p>
              <Link
                href="/dashboard/seller"
                className="block w-full rounded-xl bg-white py-2.5 text-center text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
              >
                Go to Seller Dashboard
              </Link>
            </section>
          )}
          {/* Seller Application */}
          {user?.role !== "SELLER" &&
            user?.role !== "ADMIN" &&
            !loadingSellerRequest && (
              <>
                {sellerStatus === "PENDING" && (
                  <section className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6">
                    <Clock size={22} className="mb-2 text-yellow-600" />
                    <h3 className="mb-1 font-bold text-gray-800">
                      Seller Application
                    </h3>
                    <span className="mb-2 inline-block rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-700">
                      Pending Review
                    </span>
                    <p className="text-sm text-gray-600">
                      Your application is currently being reviewed. We&apos;ll
                      notify you when a decision is made.
                    </p>
                  </section>
                )}
                {sellerStatus === "REJECTED" && (
                  <section className="rounded-2xl border border-red-200 bg-red-50 p-6">
                    <XCircle size={22} className="mb-2 text-red-500" />
                    <h3 className="mb-1 font-bold text-gray-800">
                      Seller Application
                    </h3>
                    <span className="mb-2 inline-block rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600">
                      Not Approved
                    </span>
                    <p className="mb-4 text-sm text-gray-600">
                      Your previous seller application was not approved.
                    </p>
                    <Link
                      href="/seller-request"
                      className="block w-full rounded-xl bg-red-500 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-red-600"
                    >
                      Apply Again
                    </Link>
                  </section>
                )}
                {sellerStatus === "APPROVED" && (
                  <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                    <CheckCircle size={22} className="mb-2 text-emerald-700" />
                    <h3 className="mb-1 font-bold text-gray-800">
                      Seller Application
                    </h3>
                    <span className="mb-2 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                      Approved
                    </span>
                    <p className="mb-4 text-sm text-gray-600">
                      Your seller application has been approved.
                    </p>
                    <Link
                      href="/dashboard/seller"
                      className="block w-full rounded-xl bg-emerald-700 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-emerald-800"
                    >
                      Go to Seller Dashboard
                    </Link>
                  </section>
                )}
                {!sellerStatus && (
                  <section className="rounded-2xl border border-gray-200 bg-gray-50 p-6">
                    <Store size={22} className="mb-2 text-gray-600" />
                    <h3 className="mb-1 font-bold text-gray-800">
                      Become a Seller
                    </h3>
                    <p className="mb-4 text-sm text-gray-600">
                      Start selling your products on the marketplace and reach
                      more customers.
                    </p>
                    <Link href="/seller-request">
                      <Button variant="special" className="w-full">
                        Apply to Become a Seller
                      </Button>
                    </Link>
                  </section>
                )}
              </>
            )}
        </aside>
      </div>
    </div>
  );
}
