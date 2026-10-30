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
  LayoutDashboard,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth/authContext";
import { useOrders } from "@/features/order/hooks/useOrders";
import { useSellerRequest } from "@/features/seller/hooks/useSellerRequest";
import { Button } from "@/components/ui";
import PageHeaderCard from "@/components/cards/HeroCard";
import { useWishlist } from "@/contexts/wishlist/wishlistContext";

const quickActions = [
  {
    icon: Package,
    label: "My Orders",
    href: "/shop/orders",
    desc: "Track your orders",
  },
  {
    icon: Heart,
    label: "Wishlist",
    href: "/shop/wishlist",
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
    href: "/dashboard/profile",
    desc: "Update your information",
  },
  {
    icon: Headphones,
    label: "Support",
    href: "/help",
    desc: "Get help",
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { wishlist } = useWishlist();
  const firstName = user?.name?.split(" ")[0] || "User";
  const { data: ordersData = [], isLoading: loadingOrders } = useOrders();
  const isSellerApplicationEligible =
    !!user && user.role !== "SELLER" && user.role !== "ADMIN";
  const { data: sellerRequest, isLoading: loadingSellerRequest } =
    useSellerRequest(isSellerApplicationEligible);

  const formatCurrency = (value: number) =>
    `₵${value.toLocaleString("en-GH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const orders = ordersData.slice(0, 3);
  const sellerStatus = sellerRequest?.status ?? null;
  const totalSpent = orders.reduce(
    (sum, order) => sum + Number(order.totalPrice || 0),
    0,
  );
  const totalItems = orders.reduce(
    (sum, order) =>
      sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  );

  const overviewStats = [
    {
      label: "Total Orders",
      value: ordersData.length,
      icon: ShoppingBag,
      accent: "bg-emerald-50 text-emerald-700",
      caption: "Orders placed",
    },
    {
      label: "Total Spent",
      value: formatCurrency(totalSpent),
      icon: CreditCard,
      accent: "bg-violet-50 text-violet-700",
      caption: "Across recent orders",
    },
    {
      label: "Saved Items",
      value: wishlist.length,
      icon: Heart,
      accent: "bg-rose-50 text-rose-600",
      caption: "Wishlist products",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {/* Welcome Header */}
        <PageHeaderCard
          eyebrow="My Account"
          title={`Welcome back, ${firstName}! 👋`}
          description="Manage your orders, profile, saved items, and shopping preferences from your account dashboard."
          icon={<LayoutDashboard size={29} />}
          gradient="from-emerald-50 via-white to-teal-50"
          iconBackground="bg-white/80"
          iconColor="text-emerald-700"
          className="p-6 sm:p-8 lg:p-10"
        />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="min-w-0 lg:col-span-2">
            <section className="mb-8">
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Overview
                </p>
                <h2 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">
                  Account Summary
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {overviewStats.map(
                  ({ label, value, icon: Icon, accent, caption }) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}
                        >
                          <Icon size={20} />
                        </div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                          Live
                        </span>
                      </div>
                      <p className="mt-4 text-2xl font-black tracking-tight text-slate-900">
                        {value}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {label}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{caption}</p>
                    </div>
                  ),
                )}
              </div>
            </section>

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
                {quickActions.map(({ icon: Icon, label, href, desc }) => (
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
                ))}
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
                  href="/shop/orders"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 transition hover:text-emerald-800 sm:text-sm"
                >
                  View All
                  <ArrowRight size={15} />
                </Link>
              </div>
              {loadingOrders ? (
                <div className="space-y-3 p-5 sm:p-6">
                  {Array.from({ length: 3 }).map((_, index) => (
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
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="px-5 py-14 text-center sm:px-8 sm:py-16">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
                    <Package size={29} className="text-emerald-600" />
                  </div>
                  <h3 className="mt-5 font-bold text-slate-900">
                    No orders yet
                  </h3>
                  <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
                    Your recent purchases will appear here once you place your
                    first order.
                  </p>
                  <Link
                    href="/shop/products"
                    className="mt-5 w-full inline-block"
                  >
                    <Button variant="special">Start Shopping</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3 p-5 sm:p-6">
                  {orders.map((order) => (
                    <Link
                      href={`/shop/orders/${order.id}`}
                      key={order.id}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-emerald-100 hover:bg-emerald-50/30"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 sm:flex">
                          <Package size={18} className="text-slate-500" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800">
                            Order #{order.id}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-black text-slate-900">
                          ₵{Number(order.totalPrice || 0).toLocaleString()}
                        </p>
                        <span
                          className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${
                            order.status === "DELIVERED"
                              ? "bg-emerald-100 text-emerald-700"
                              : order.status === "CANCELLED"
                                ? "bg-red-100 text-red-600"
                                : order.status === "SHIPPED"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-amber-100 text-amber-700"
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
            {/* Activity */}
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
                    <TrendingUp size={18} className="text-emerald-700" />
                  </div>
                  <h3 className="font-bold text-slate-900">Your Activity</h3>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Based on your recent orders.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between rounded-xl px-3 py-3 hover:bg-slate-50">
                  <span className="text-sm text-slate-500">Recent Orders</span>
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
                  <span className="text-sm text-slate-500">Items Ordered</span>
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
                    <Shield size={19} className="text-emerald-400" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Platform Management
                  </p>
                </div>
                <h3 className="text-lg font-bold">Admin Account</h3>
                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Manage users, sellers, products, and platform activity.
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
                <h3 className="text-lg font-bold">Seller Account</h3>
                <p className="mt-1 text-sm leading-6 text-emerald-100">
                  Manage your products, orders, and seller activity.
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
                        <Clock3 size={21} className="text-amber-600" />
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
                        Your seller request is being reviewed by the platform
                        team.
                      </p>
                    </section>
                  )}
                  {/* APPROVED */}
                  {sellerStatus === "APPROVED" && (
                    <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100">
                        <CheckCircle size={21} className="text-emerald-600" />
                      </div>
                      <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                        Seller Application
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">
                        Approved
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        Your seller account is ready. You can now access the
                        seller dashboard.
                      </p>
                      <Link
                        href="/dashboard/seller"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
                      >
                        Open Seller Dashboard
                        <ArrowRight size={16} />
                      </Link>
                    </section>
                  )}
                  {/* REJECTED */}
                  {sellerStatus === "REJECTED" && (
                    <section className="rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-100">
                        <XCircle size={21} className="text-red-600" />
                      </div>
                      <p className="text-xs font-bold uppercase tracking-widest text-red-700">
                        Seller Application
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">
                        Application Declined
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        Your seller request was not approved. You can apply
                        again after updating the needed details.
                      </p>
                      <Link
                        href="/dashboard/seller/seller-request"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
                      >
                        Review Application
                        <ArrowRight size={16} />
                      </Link>
                    </section>
                  )}
                  {!sellerStatus && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
                        <Store size={21} className="text-emerald-700" />
                      </div>
                      <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                        Become a Seller
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">
                        Start Selling Today
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        Turn your inventory into income by applying to sell on
                        the platform.
                      </p>
                      <Link
                        href="/dashboard/seller-request"
                        className="mt-5 w-full"
                      >
                        <Button variant="special">
                          Apply Now
                          <ArrowRight size={16} />
                        </Button>
                      </Link>
                    </section>
                  )}
                </>
              )}
          </aside>
        </div>
      </div>
    </main>
  );
}
