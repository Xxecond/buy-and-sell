"use client";

import { BarChart3, Download, TrendingUp, Wallet, Users, Percent, ArrowUpRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import HeaderCard from "@/components/cards/AdminHeroCard";
import { getAdminReports } from "@/features/admin/services/admin";
import { queryKeys } from "@/lib/react-query/queryKeys";

const formatCurrency = (value: number | string) =>
  `GH₵ ${Number(value || 0).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function AdminReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.admin.reports,
    queryFn: getAdminReports,
    staleTime: 1000 * 60 * 2,
  });

  const summary = data?.summary ?? {
    totalRevenue: 0,
    netRevenue: 0,
    grossSales: 0,
    refundRate: 0,
    avgOrderValue: 0,
    conversionRate: 0,
  };

  const topSellers = data?.topSellers ?? [];
  const categoryBreakdown = data?.categoryBreakdown ?? [];
  const dailyRevenue = data?.dailyRevenue ?? [];

  const statCards = [
    {
      label: "Gross sales",
      value: formatCurrency(summary.grossSales),
      description: "Total sales before deductions",
      icon: Wallet,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
    },
    {
      label: "Net revenue",
      value: formatCurrency(summary.netRevenue),
      description: "After fees and refunds",
      icon: TrendingUp,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
    },
    {
      label: "Avg order value",
      value: formatCurrency(summary.avgOrderValue),
      description: "Per completed purchase",
      icon: Percent,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-700",
    },
    {
      label: "Conversion rate",
      value: `${summary.conversionRate.toFixed(1)}%`,
      description: "Visitors to buyers",
      icon: Users,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-700",
    },
  ];

  const maxRevenue = Math.max(...dailyRevenue.map((item) => item.revenue), 1);

  return (
    <main className="min-h-full">
      <HeaderCard
        icon={BarChart3}
        title="Reports"
        description="Review revenue trends, seller performance, and category-level sales from the marketplace."
        rightContent={
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10"
          >
            <Download size={15} />
            Download report
          </button>
        }
      />

      <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, description, icon: Icon, iconBg, iconColor }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}>
                <Icon className={iconColor} size={20} />
              </div>
              <ArrowUpRight size={18} className="text-slate-400" />
            </div>
            <p className="mt-4 text-2xl font-black tracking-tight text-slate-900">{value}</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{label}</p>
            <p className="mt-1 text-xs text-slate-500">{description}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.45fr_0.85fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Performance</p>
              <h2 className="mt-2 text-xl font-black text-slate-900">Revenue over the last 7 days</h2>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              +12.4% vs last week
            </span>
          </div>

          {isLoading ? (
            <div className="grid h-64 items-end gap-3 sm:grid-cols-7">
              {Array.from({ length: 7 }).map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-t-xl bg-slate-100" />
              ))}
            </div>
          ) : (
            <div className="grid h-64 items-end gap-3 sm:grid-cols-7">
              {dailyRevenue.map((item) => (
                <div key={item.label} className="flex h-full flex-col justify-end gap-2">
                  <div className="flex justify-center text-[11px] font-semibold text-slate-500">{item.orders}</div>
                  <div
                    className="w-full rounded-t-xl bg-gradient-to-t from-emerald-600 to-emerald-400"
                    style={{ height: `${(item.revenue / maxRevenue) * 100}%` }}
                    title={`${item.label}: GH₵ ${item.revenue}`}
                  />
                  <div className="text-center text-[11px] font-semibold text-slate-500">{item.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Summary</p>
          <h2 className="mt-2 text-xl font-black text-slate-900">Marketplace snapshot</h2>

          <div className="mt-5 space-y-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Total revenue</p>
              <p className="mt-2 text-2xl font-black text-slate-900">{formatCurrency(summary.totalRevenue)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Refund rate</p>
              <p className="mt-2 text-2xl font-black text-slate-900">{summary.refundRate.toFixed(1)}%</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Order volume</p>
              <p className="mt-2 text-2xl font-black text-slate-900">{dailyRevenue.reduce((sum, item) => sum + item.orders, 0)}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Category mix</p>
          <h2 className="mt-2 text-xl font-black text-slate-900">Sales by category</h2>

          <div className="mt-5 space-y-4">
            {categoryBreakdown.map((category) => (
              <div key={category.name}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{category.name}</span>
                  <span className="font-semibold text-slate-900">{category.value}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                    style={{ width: `${category.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Top sellers</p>
          <h2 className="mt-2 text-xl font-black text-slate-900">Best performers</h2>

          <div className="mt-5 space-y-3">
            {topSellers.map((seller, index) => (
              <div key={seller.name} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{seller.name}</p>
                    <p className="text-xs text-slate-500">{seller.orders} orders</p>
                  </div>
                </div>
                <span className="font-bold text-slate-900">{formatCurrency(seller.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
