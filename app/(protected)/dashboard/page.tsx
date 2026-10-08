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
  Clock3,
  CheckCircle,
  XCircle,
  Shield,
  ArrowRight,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth/authContext";
import { getMyOrders } from "@/features/order/services/order";
import {
  getSellerRequest,
  SellerRequestStatus,
} from "@/features/seller/services/seller";
import { Button } from "@/components/ui";
import { Order } from "@/features/order/type";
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
    href: "/account/wishlist",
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
export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] || "User";
  const [orders, setOrders] = useState<Order[]>([]);
  const [sellerStatus, setSellerStatus] =
    useState<SellerRequestStatus | null>(null);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingSellerRequest, setLoadingSellerRequest] =
    useState(true);
  // ==========================================
  // LOAD ORDERS
  // ==========================================
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getMyOrders();
        setOrders(data.slice(0, 3));
      } catch (error) {
        console.error(
          "Failed to fetch orders:",
          error,
        );
      } finally {
        setLoadingOrders(false);
      }
    };
    if (user) {
      fetchOrders();
    } else {
      setLoadingOrders(false);
    }
  }, [user]);
  // ==========================================
  // LOAD SELLER REQUEST
  // ==========================================
  useEffect(() => {
    const fetchSellerRequest = async () => {
      // Sellers and admins don't need the application card.
      if (
        user?.role === "SELLER" ||
        user?.role === "ADMIN"
      ) {
        setSellerStatus(null);
        setLoadingSellerRequest(false);
        return;
      }
      try {
        setLoadingSellerRequest(true);
        const request = await getSellerRequest();
        setSellerStatus(
          request?.status ?? null,
        );
      } catch (error) {
        console.error(
          "Failed to fetch seller request:",
          error,
        );
        setSellerStatus(null);
      } finally {
        setLoadingSellerRequest(false);
      }
    };
    if (user) {
      fetchSellerRequest();
    }
  }, [user]);
  // ==========================================
  // ACTIVITY
  // ==========================================
  const totalSpent = orders.reduce(
    (sum, order) =>
      sum + Number(order.totalPrice || 0),
    0,
  );
  const totalItems = orders.reduce(
    (sum, order) =>
      sum +
      order.items.reduce(
        (itemSum, item) =>
          itemSum + item.quantity,
        0,
      ),
    0,
  );
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {/* Welcome */}
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-emerald-100/60 blur-3xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-emerald-700">
                My Account
              </p>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Welcome back, {firstName}! 👋
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Manage your orders, profile, saved items,
                and shopping preferences from your account
                dashboard.
              </p>
            </div>
            <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/80 shadow-sm sm:flex">
              <ShoppingBag
                size={29}
                className="text-emerald-700"
              />
            </div>
          </div>
        </section>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="min-w-0 lg:col-span-2">
            {/* Quick Actions */}
            <section className="mb-8">
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Shortcuts
                </p>
                <h2 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">
                  Quick Actions
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Quickly access the things you use most.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                {quickActions.map(
                  ({
                    icon: Icon,
                    label,
                    href,
                    desc,
                  }) => (
                    <Link
                      key={href}
                      href={href}
                      className="group rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-100 hover:shadow-md sm:p-5"
                    >
                      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 transition group-hover:bg-emerald-100 sm:h-12 sm:w-12">
                        <Icon
                          size={21}
                          className="text-emerald-700 sm:size-[23px]"
                        />
                      </div>
                      <h3 className="mb-1 text-xs font-bold text-slate-800 sm:text-sm">
                        {label}
                      </h3>
                      <p className="hidden text-xs text-slate-500 sm:block">
                        {desc}
                      </p>
                    </Link>
                  ),
                )}
              </div>
            </section>
            {/* Recent Orders */}
            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                    Shopping Activity
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                    Recent Orders
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your latest purchases.
                  </p>
                </div>
                <Link
                  href="/orders"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 transition hover:text-emerald-800 sm:text-sm"
                >
                  View All
                  <ArrowRight size={15} />
                </Link>
              </div>
              {loadingOrders ? (
                <div className="space-y-3 p-5 sm:p-6">
                  {Array.from({ length: 3 }).map(
                    (_, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between rounded-xl border border-slate-100 p-4"
                      >
                        <div className="space-y-2">
                          <div className="h-4 w-28 animate-pulse rounded bg-slate-100" />
                          <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
                        </div>
                        <div className="space-y-2 text-right">
                          <div className="ml-auto h-4 w-20 animate-pulse rounded bg-slate-100" />
                          <div className="ml-auto h-5 w-16 animate-pulse rounded-full bg-slate-100" />
                        </div>
                      </div>
                    ),
                  )}
                </div>
              ) : orders.length === 0 ? (
                <div className="px-5 py-14 text-center sm:px-8 sm:py-16">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
                    <Package
                      size={29}
                      className="text-emerald-600"
                    />
                  </div>
                  <h3 className="mt-5 font-bold text-slate-900">
                    No orders yet
                  </h3>
                  <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
                    Your recent purchases will appear
                    here once you place your first order.
                  </p>
                  <Link
                    href="/shop/products"
                    className="mt-5 inline-block"
                  >
                    <Button variant="special">
                      Start Shopping
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3 p-5 sm:p-6">
                  {orders.map((order) => (
                    <Link
                      href={`/orders/${order.id}`}
                      key={order.id}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-emerald-100 hover:bg-emerald-50/30"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 sm:flex">
                          <Package
                            size={18}
                            className="text-slate-500"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800">
                            Order #{order.id}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                            {new Date(
                              order.createdAt,
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-black text-slate-900">
                          ₵
                          {Number(
                            order.totalPrice || 0,
                          ).toLocaleString()}
                        </p>
                        <span
                          className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${
                            order.status ===
                            "DELIVERED"
                              ? "bg-emerald-100 text-emerald-700"
                              : order.status ===
                                  "CANCELLED"
                                ? "bg-red-100 text-red-600"
                                : order.status ===
                                    "SHIPPED"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {order.status
                            .toLowerCase()
                            .replace(
                              "_",
                              " ",
                            )}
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
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                    Account
                  </p>
                  <h3 className="mt-1 font-bold text-slate-900">
                    Account Info
                  </h3>
                </div>
                <Link
                  href="/profile"
                  className="text-xs font-bold text-emerald-700 transition hover:text-emerald-800"
                >
                  Edit
                </Link>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                  <span className="text-lg font-black text-emerald-700">
                    {firstName[0]?.toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-800">
                    {user?.name}
                  </p>
                  <p className="truncate text-sm text-slate-500">
                    {user?.email}
                  </p>
                </div>
              </div>
              <Link href="/profile">
                <Button
                  variant="special"
                  className="mt-5 w-full"
                >
                  Manage Profile
                </Button>
              </Link>
            </section>
            {/* Activity */}
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
                    <TrendingUp
                      size={18}
                      className="text-emerald-700"
                    />
                  </div>
                  <h3 className="font-bold text-slate-900">
                    Your Activity
                  </h3>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Based on your recent orders.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between rounded-xl px-3 py-3 hover:bg-slate-50">
                  <span className="text-sm text-slate-500">
                    Recent Orders
                  </span>
                  <span className="font-black text-slate-800">
                    {orders.length}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl px-3 py-3 hover:bg-slate-50">
                  <span className="text-sm text-slate-500">
                    Recent Spending
                  </span>
                  <span className="font-black text-slate-800">
                    ₵{totalSpent.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl px-3 py-3 hover:bg-slate-50">
                  <span className="text-sm text-slate-500">
                    Items Ordered
                  </span>
                  <span className="font-black text-slate-800">
                    {totalItems}
                  </span>
                </div>
              </div>
            </section>
            {/* Admin */}
            {user?.role === "ADMIN" && (
              <section className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                    <Shield
                      size={19}
                      className="text-emerald-400"
                    />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Platform Management
                  </p>
                </div>
                <h3 className="text-lg font-bold">
                  Admin Account
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Manage users, sellers, products, and
                  platform activity.
                </p>
                <Link
                  href="/dashboard/admin"
                  className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                >
                  Go to Admin Panel
                  <ArrowRight size={16} />
                </Link>
              </section>
            )}
            {/* Seller */}
            {user?.role === "SELLER" && (
              <section className="rounded-2xl bg-emerald-700 p-6 text-white shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                    <Store size={19} />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-200">
                    Seller Center
                  </p>
                </div>
                <h3 className="text-lg font-bold">
                  Seller Account
                </h3>
                <p className="mt-1 text-sm leading-6 text-emerald-100">
                  Manage your products, orders, and seller
                  activity.
                </p>
                <Link
                  href="/dashboard/seller"
                  className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50"
                >
                  Go to Seller Dashboard
                  <ArrowRight size={16} />
                </Link>
              </section>
            )}
            {/* Seller Application */}
            {user?.role !== "SELLER" &&
              user?.role !== "ADMIN" &&
              !loadingSellerRequest && (
                <>
                  {/* PENDING */}
                  {sellerStatus === "PENDING" && (
                    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100">
                        <Clock3
                          size={21}
                          className="text-amber-600"
                        />
                      </div>
                      <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
                        Seller Application
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">
                        Application Under Review
                      </h3>
                      <span className="mt-3 inline-flex rounded-full bg-amber-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                        Pending Review
                      </span>
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        Your application has been
                        submitted successfully and is
                        currently being reviewed by our
                        team. We&apos;ll notify you once a
                        decision has been made.
                      </p>
                      <Link
                        href="/dashboard/seller/seller-request"
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white py-3 text-sm font-bold text-amber-700 transition hover:bg-amber-100"
                      >
                        View Application
                        <ArrowRight size={16} />
                      </Link>
                    </section>
                  )}
                  {/* REJECTED */}
                  {sellerStatus === "REJECTED" && (
                    <section className="rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-100">
                        <XCircle
                          size={21}
                          className="text-red-500"
                        />
                      </div>
                      <p className="text-xs font-bold uppercase tracking-widest text-red-600">
                        Seller Application
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">
                        Application Not Approved
                      </h3>
                      <span className="mt-3 inline-flex rounded-full bg-red-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-red-600">
                        Not Approved
                      </span>
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        Your previous seller application
                        was not approved. You can submit
                        another application with updated
                        information.
                      </p>
                      <Link
                        href="/dashboard/seller/seller-request"
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 py-3 text-sm font-bold text-white transition hover:bg-red-600"
                      >
                        Apply Again
                        <ArrowRight size={16} />
                      </Link>
                    </section>
                  )}
                  {/* APPROVED */}
                  {sellerStatus === "APPROVED" && (
                    <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100">
                        <CheckCircle
                          size={21}
                          className="text-emerald-700"
                        />
                      </div>
                      <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                        Seller Application
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">
                        Application Approved
                      </h3>
                      <span className="mt-3 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                        Approved
                      </span>
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        Congratulations! Your seller
                        application has been approved and
                        your seller account is ready.
                      </p>
                      <Link
                        href="/dashboard/seller"
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
                      >
                        Go to Seller Dashboard
                        <ArrowRight size={16} />
                      </Link>
                    </section>
                  )}
                  {/* NO APPLICATION */}
                  {!sellerStatus && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100">
                        <Store
                          size={21}
                          className="text-slate-600"
                        />
                      </div>
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                        Seller Program
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">
                        Become a Seller
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        Start selling your products on the
                        marketplace and reach more
                        customers.
                      </p>
                      <Link
                        href="/dashboard/seller/seller-request"
                        className="mt-5 block"
                      >
                        <Button
                          variant="special"
                          className="w-full"
                        >
                          Apply to Become a Seller
                        </Button>
                      </Link>
                    </section>
                  )}
                </>
              )}
            {/* Seller request loading */}
            {user?.role !== "SELLER" &&
              user?.role !== "ADMIN" &&
              loadingSellerRequest && (
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <div className="h-11 w-11 animate-pulse rounded-xl bg-slate-100" />
                  <div className="mt-4 h-4 w-32 animate-pulse rounded bg-slate-100" />
                  <div className="mt-2 h-6 w-44 animate-pulse rounded bg-slate-100" />
                  <div className="mt-3 h-10 w-full animate-pulse rounded bg-slate-100" />
                  <div className="mt-5 h-11 w-full animate-pulse rounded-xl bg-slate-100" />
                </section>
              )}
          </aside>
        </div>
      </div>
    </main>
  );
}