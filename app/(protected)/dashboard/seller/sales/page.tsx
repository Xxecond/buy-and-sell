"use client";
import { useState } from "react";
import type { ElementType } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BarChart3,
  Boxes,
  ChevronRight,
  CircleDollarSign,
  Clock,
  Package,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import SellerHeroCard from "@/components/cards/sellerHeroCard";
import Modal from "@/components/ui/Modal";
import { useSellerSales } from "@/features/order/hooks/useSellerSales";
import { getImageUrl } from "@/lib/imageUrl";
const formatCurrency = (value: number) =>
  `GH₵ ${Number(value || 0).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
const formatDate = (date: string | Date) => {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "—";
  return parsedDate.toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};
export default function SalesPage() {
  const { analytics, isLoading, isFetching, error, refetch } = useSellerSales();
  const [modalMessage, setModalMessage] = useState("");
  const showModal = (message: string) => setModalMessage(message);
  const handleRefresh = async () => {
    const result = await refetch();
    if (result.error) {
      showModal("Unable to refresh sales data. Please try again.");
    }
  };
  const {
    totalRevenue,
    totalOrders,
    productsSold,
    customers,
    averageOrderValue,
    pendingOrders,
    monthlyRevenue,
    recentSales,
  } = analytics;
  const statCards = [
    {
      label: "Total Revenue",
      value: formatCurrency(totalRevenue),
      icon: CircleDollarSign,
      color: "text-emerald-700",
      bg: "bg-emerald-50",
    },
    {
      label: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      color: "text-blue-700",
      bg: "bg-blue-50",
    },
    {
      label: "Products Sold",
      value: productsSold,
      icon: Package,
      color: "text-violet-700",
      bg: "bg-violet-50",
    },
    {
      label: "Customers",
      value: customers,
      icon: Users,
      color: "text-amber-700",
      bg: "bg-amber-50",
    },
  ];
  const maxRevenue = Math.max(
    ...monthlyRevenue.map((item) => Number(item.value) || 0),
    1,
  );
  return (
    <main className="min-h-full space-y-6 bg-slate-50">
      {/* Header */}
      <SellerHeroCard
        eyebrow="Seller Center"
        title="Sales Overview"
        description="Track your store performance."
        icon={BarChart3}
        rightContent={
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-60"
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
            {isFetching ? "Refreshing..." : "Refresh"}
          </button>
        }
      />
      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${bg}`}
            >
              <Icon size={19} className={color} />
            </div>
            <div className="min-w-0">
              <p className="break-words text-xl font-bold text-slate-900">
                {isLoading ? "..." : value}
              </p>
              <p className="text-xs font-medium text-slate-500 md:text-sm">
                {label}
              </p>
            </div>
          </div>
        ))}
      </section>
      {/* Revenue and Summary */}
      <section className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
        {/* Revenue Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Revenue Overview
              </h2>
              <p className="text-sm text-slate-500">
                Monthly · {new Date().getFullYear()}
              </p>
            </div>
            <TrendingUp size={20} className="text-emerald-700" />
          </div>
          {isLoading ? (
            <div className="grid h-64 grid-cols-6 items-end gap-3 sm:grid-cols-12">
              {Array.from({ length: 12 }).map((_, index) => (
                <div
                  key={index}
                  className="h-20 animate-pulse rounded-t-lg bg-slate-100"
                />
              ))}
            </div>
          ) : monthlyRevenue.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No revenue data available.
            </div>
          ) : (
            <div className="grid h-64 grid-cols-6 items-end gap-2 sm:grid-cols-12 sm:gap-3">
              {monthlyRevenue.map((item) => {
                const value = Number(item.value) || 0;
                return (
                  <div
                    key={item.month}
                    className="flex h-full min-w-0 flex-col justify-end gap-2"
                  >
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-emerald-600 to-emerald-400"
                      style={{
                        height: `${
                          value > 0
                            ? Math.max((value / maxRevenue) * 100, 3)
                            : 0
                        }%`,
                      }}
                      title={`${item.month}: ${formatCurrency(value)}`}
                    />
                    <p className="truncate text-center text-[10px] font-medium text-slate-500">
                      {item.month}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {/* Sales Summary */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <h2 className="text-lg font-bold text-slate-900">Sales Summary</h2>
          <div className="mt-4 space-y-3">
            <SummaryCard
              label="Average Order"
              value={formatCurrency(averageOrderValue)}
              icon={CircleDollarSign}
            />
            <SummaryCard
              label="Pending Orders"
              value={pendingOrders}
              icon={Clock}
            />
            <SummaryCard
              label="Products Sold"
              value={productsSold}
              icon={Boxes}
            />
          </div>
          <Link
            href="/dashboard/seller/orders"
            className="mt-4 flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
          >
            View Orders
            <ChevronRight size={17} />
          </Link>
        </div>
      </section>
      {/* Recent Sales */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recent Sales</h2>
          <Link
            href="/dashboard/seller/orders"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            View all
            <ChevronRight size={16} />
          </Link>
        </div>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : recentSales.length === 0 ? (
          <div className="flex min-h-52 flex-col items-center justify-center text-center">
            <ShoppingBag size={32} className="text-slate-300" />
            <p className="mt-3 font-semibold text-slate-800">No sales yet</p>
            <Link
              href="/dashboard/seller/products"
              className="mt-3 text-sm font-semibold text-emerald-700 hover:underline"
            >
              Manage Products
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentSales.map((sale) => {
              const imageUrl = sale.product.imageUrl
                ? getImageUrl(sale.product.imageUrl)
                : null;
              return (
                <article
                  key={sale.id}
                  className="flex flex-col gap-3 rounded-lg p-3 transition hover:bg-slate-50 sm:flex-row sm:items-center"
                >
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={sale.product.title}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <Package size={20} className="text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-slate-900">
                      {sale.product.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {sale.customer} · Order #{sale.orderId}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {formatDate(sale.createdAt)} · Qty: {sale.quantity}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <p className="text-sm font-bold text-slate-900">
                      {formatCurrency(sale.price * sale.quantity)}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        sale.paymentStatus === "PAID"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {sale.paymentStatus === "PAID" ? "Paid" : "Pending"}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      {/* Error Modal */}
      {modalMessage && (
        <Modal
          message={modalMessage}
          singleButton={true}
          open={!!modalMessage}
          onConfirm={() => setModalMessage("")}
        />
      )}
      {error && !isLoading && (
        <button
          type="button"
          onClick={handleRefresh}
          className="text-sm font-semibold text-emerald-700 hover:underline"
        >
          Retry loading sales
        </button>
      )}
    </main>
  );
}
function SummaryCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: ElementType;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}
