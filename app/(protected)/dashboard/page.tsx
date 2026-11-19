"use client";

import Link from "next/link";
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

import { useAuth } from "@/contexts/auth/authContext";
import { useWishlist } from "@/contexts/wishlist/wishlistContext";
import { useOrders } from "@/features/order/hooks/useOrders";
import { useMySellerRequest } from "@/features/seller/hooks/useSellerRequests";

import { Button } from "@/components/ui";
import PageHeaderCard from "@/components/cards/HeroCard";

const quickActions = [
  { icon: Package, label: "My Orders", href: "/shop/orders" },
  { icon: Heart, label: "Wishlist", href: "/shop/wishlist" },
  { icon: MapPin, label: "Addresses", href: "/dashboard/addresses" },
  {
    icon: CreditCard,
    label: "Payment Methods",
    href: "/dashboard/payment-methods",
  },
  { icon: User, label: "Profile", href: "/dashboard/profile" },
  { icon: Headphones, label: "Support", href: "/help" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { wishlist } = useWishlist();

  const { data: ordersData = [], isLoading: loadingOrders } = useOrders();

  const isSellerEligible =
    !!user && user.role !== "SELLER" && user.role !== "ADMIN";

  const {
    data: sellerRequest,
    isLoading: loadingSellerRequest,
    isError: sellerRequestError,
  } = useMySellerRequest(isSellerEligible);

  const firstName = user?.name?.split(" ")[0] || "User";

  const orders = ordersData.slice(0, 3);

  const totalSpent = ordersData.reduce(
    (sum, order) => sum + Number(order.totalPrice || 0),
    0,
  );

  const recentSpent = orders.reduce(
    (sum, order) => sum + Number(order.totalPrice || 0),
    0,
  );

  const totalItems = orders.reduce(
    (sum, order) =>
      sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  );

  const formatCurrency = (value: number) =>
    `₵${value.toLocaleString("en-GH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const overviewStats = [
    {
      label: "Total Orders",
      value: ordersData.length,
      icon: ShoppingBag,
      style: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Total Spent",
      value: formatCurrency(totalSpent),
      icon: CreditCard,
      style: "bg-violet-50 text-violet-700",
    },
    {
      label: "Saved Items",
      value: wishlist.length,
      icon: Heart,
      style: "bg-rose-50 text-rose-600",
    },
  ];

  const sellerStatus = sellerRequest?.status;

  const sellerStatusConfig = {
    PENDING: {
      icon: Clock3,
      title: "Application Under Review",
      description: "Your application is being reviewed.",
      style: "border-amber-200 bg-amber-50 text-amber-700",
    },
    APPROVED: {
      icon: CheckCircle,
      title: "Application Approved",
      description: "Your seller account is ready.",
      style: "border-emerald-200 bg-emerald-50 text-emerald-700",
    },
    REJECTED: {
      icon: XCircle,
      title: "Application Declined",
      description: "Your application was not approved.",
      style: "border-red-200 bg-red-50 text-red-700",
    },
  };

  const getOrderStatusStyle = (status: string) => {
    switch (status) {
      case "DELIVERED":
        return "bg-emerald-100 text-emerald-700";
      case "CANCELLED":
        return "bg-red-100 text-red-600";
      case "SHIPPED":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl space-y-6 px-5 py-6 lg:px-8">
        <PageHeaderCard
          eyebrow="My Account"
          title={`Welcome back, ${firstName}!`}
          description="Manage your account and orders."
          icon={<LayoutDashboard size={26} />}
          gradient="from-emerald-50 via-white to-teal-50"
          iconBackground="bg-white/80"
          iconColor="text-emerald-700"
          className="p-5 sm:p-7"
        />

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="min-w-0 space-y-6 lg:col-span-2">
            {/* Overview */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-slate-900">
                Account Overview
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {overviewStats.map(({ label, value, icon: Icon, style }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div
                      className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${style}`}
                    >
                      <Icon size={19} />
                    </div>

                    <p className="break-words text-xl font-bold text-slate-900">
                      {value}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">{label}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-8">
              <div className="mb-5">
                <h2 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">
                  Quick Actions
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                {quickActions.map(({ icon: Icon, label, href}) => (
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
                  </Link>
                ))}
              </div>
            </section>
            {/* Recent Orders */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 p-4">
                <h2 className="font-bold text-slate-900">Recent Orders</h2>

                <Link
                  href="/shop/orders"
                  className="flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  View All <ArrowRight size={14} />
                </Link>
              </div>

              {loadingOrders ? (
                <div className="space-y-3 p-4">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-16 animate-pulse rounded-lg bg-slate-100"
                    />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <Package size={30} className="mx-auto text-slate-300" />

                  <p className="mt-3 text-sm font-semibold text-slate-800">
                    No orders yet
                  </p>

                  <Link href="/shop/products">
                    <Button variant="special" className="mt-4 max-w-sm">Start Shopping</Button>
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <Link
                      key={order.id}
                      href={`/shop/orders/${order.id}`}
                      className="flex items-center justify-between gap-3 p-4 transition hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800">
                          Order #{order.id}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-sm font-bold text-slate-900">
                          ₵{Number(order.totalPrice || 0).toLocaleString()}
                        </p>

                        <span
                          className={`mt-1 inline-flex rounded-full px-2 py-1 text-[10px] font-bold capitalize ${getOrderStatusStyle(order.status)}`}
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
          <aside className="space-y-5">
            {/* Activity */}
            <section className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center gap-2">
                <TrendingUp size={19} className="text-emerald-700" />
                <h3 className="font-bold text-slate-900">Recent Activity</h3>
              </div>

              <div className="space-y-3">
                {[
                  { label: "Recent Orders", value: orders.length },
                  {
                    label: "Recent Spending",
                    value: formatCurrency(recentSpent),
                  },
                  { label: "Items Ordered", value: totalItems },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-slate-500">{label}</span>
                    <span className="font-bold text-slate-800">{value}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Admin */}
            {user?.role === "ADMIN" && (
              <section className="rounded-xl bg-slate-900 p-5 text-white">
                <div className="flex items-center gap-2">
                  <Shield size={19} className="text-emerald-400" />
                  <h3 className="font-bold">Admin Account</h3>
                </div>

                <p className="mt-2 text-sm text-slate-400">
                  Manage your platform.
                </p>

                <Link href="/dashboard/admin">
                  <Button variant="special" className="mt-4 w-full">
                    Admin Panel <ArrowRight size={15} />
                  </Button>
                </Link>
              </section>
            )}

            {/* Seller */}
            {user?.role === "SELLER" && (
              <section className="rounded-xl bg-emerald-700 p-5 text-white">
                <div className="flex items-center gap-2">
                  <Store size={19} />
                  <h3 className="font-bold">Seller Account</h3>
                </div>

                <p className="mt-2 text-sm text-emerald-100">
                  Manage your store and orders.
                </p>

                <Link href="/dashboard/seller">
                  <Button variant="secondary" className="mt-4 w-full">
                    Seller Dashboard <ArrowRight size={15} />
                  </Button>
                </Link>
              </section>
            )}

            {/* Seller Application */}
            {isSellerEligible && !loadingSellerRequest && (
              <>
                {sellerRequestError ? (
                  <section className="rounded-xl border border-red-200 bg-red-50 p-4">
                    <p className="text-sm font-semibold text-red-700">
                      Unable to load your seller application.
                    </p>
                  </section>
                ) : sellerStatus ? (
                  <section
                    className={`rounded-xl border p-4 ${sellerStatusConfig[sellerStatus].style}`}
                  >
                    {(() => {
                      const {
                        icon: Icon,
                        title,
                        description,
                      } = sellerStatusConfig[sellerStatus];

                      return (
                        <>
                          <div className="mb-3 flex items-center gap-2">
                            <Icon size={20} />
                            <h3 className="text-sm font-bold">{title}</h3>
                          </div>

                          <p className="text-xs opacity-80">{description}</p>

                          {sellerStatus === "APPROVED" && (
                            <Link
                              href="/dashboard/seller"
                              className="mt-4 inline-flex items-center gap-2 text-xs font-bold hover:underline"
                            >
                              Open Seller Dashboard <ArrowRight size={14} />
                            </Link>
                          )}

                          {sellerStatus === "REJECTED" && (
                            <Link
                              href="/dashboard/seller/seller-request"
                              className="mt-4 inline-flex items-center gap-2 text-xs font-bold hover:underline"
                            >
                              Review Application <ArrowRight size={14} />
                            </Link>
                          )}
                        </>
                      );
                    })()}
                  </section>
                ) : (
                  <section className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-2">
                      <Store size={20} className="text-emerald-700" />
                      <h3 className="font-bold text-slate-900">
                        Become a Seller
                      </h3>
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      Start selling on Shoply.
                    </p>

                    <Link href="/dashboard/seller-request">
                      <Button variant="special" className="mt-4 w-full">
                        Apply Now <ArrowRight size={15} />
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
