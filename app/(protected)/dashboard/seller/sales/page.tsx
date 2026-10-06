"use client";

import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";

const salesStats = [
  {
    label: "Total Revenue",
    value: "GH₵ 0.00",
    change: "+0%",
    description: "Compared with last month",
    icon: CircleDollarSign,
    positive: true,
  },
  {
    label: "Total Orders",
    value: "0",
    change: "+0%",
    description: "Compared with last month",
    icon: ShoppingBag,
    positive: true,
  },
  {
    label: "Products Sold",
    value: "0",
    change: "+0%",
    description: "Compared with last month",
    icon: Package,
    positive: true,
  },
  {
    label: "Customers",
    value: "0",
    change: "+0%",
    description: "Compared with last month",
    icon: Users,
    positive: true,
  },
];

//const recentSales = [
// Real sales will be connected here later.
//];

const chartData = [
  { month: "Jan", value: 0 },
  { month: "Feb", value: 0 },
  { month: "Mar", value: 0 },
  { month: "Apr", value: 0 },
  { month: "May", value: 0 },
  { month: "Jun", value: 0 },
  { month: "Jul", value: 0 },
  { month: "Aug", value: 0 },
  { month: "Sep", value: 0 },
  { month: "Oct", value: 0 },
];

export default function SalesPages() {
  const maxValue = Math.max(...chartData.map((item) => item.value), 1);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {/* Header */}
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-100/60 blur-3xl" />

          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                  <BarChart3 size={17} className="text-emerald-700" />
                </span>

                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Seller Analytics
                </p>
              </div>

              <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Sales Overview
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Track your sales, revenue, orders, and customer activity from
                one place.
              </p>
            </div>

            <button
              type="button"
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
            >
              <CalendarDays size={17} />
              This Year
            </button>
          </div>
        </section>

        {/* Stats */}
        <section className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {salesStats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                    <Icon size={20} className="text-emerald-700" />
                  </div>

                  <span
                    className={`inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-[10px] font-bold ${
                      stat.positive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {stat.positive ? (
                      <ArrowUpRight size={12} />
                    ) : (
                      <ArrowDownRight size={12} />
                    )}
                    {stat.change}
                  </span>
                </div>

                <p className="mt-4 text-xs font-medium text-slate-500 sm:text-sm">
                  {stat.label}
                </p>

                <p className="mt-1 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                  {stat.value}
                </p>

                <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </section>

        {/* Main Analytics */}
        <section className="grid gap-6 lg:grid-cols-3">
          {/* Sales Chart */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
            <div className="mb-7 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  Revenue Overview
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your revenue performance throughout the year.
                </p>
              </div>

              <div className="hidden items-center gap-1.5 text-xs font-semibold text-emerald-700 sm:flex">
                <TrendingUp size={15} />
                Revenue
              </div>
            </div>

            {/* Chart */}
            <div className="relative">
              <div className="flex h-64 items-end gap-2 sm:gap-4">
                {chartData.map((item) => {
                  const height =
                    item.value === 0
                      ? 4
                      : Math.max((item.value / maxValue) * 100, 8);

                  return (
                    <div
                      key={item.month}
                      className="group flex h-full flex-1 flex-col justify-end"
                    >
                      <div className="relative flex flex-1 items-end">
                        <div
                          className="w-full rounded-t-lg bg-emerald-100 transition-all duration-300 group-hover:bg-emerald-200"
                          style={{
                            height: `${height}%`,
                          }}
                        >
                          {item.value > 0 && (
                            <div className="absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white group-hover:block">
                              GH₵ {item.value.toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="mt-3 text-center text-[10px] font-medium text-slate-400 sm:text-xs">
                        {item.month}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="pointer-events-none absolute inset-x-0 top-0 space-y-16">
                <div className="border-t border-dashed border-slate-100" />
                <div className="border-t border-dashed border-slate-100" />
                <div className="border-t border-dashed border-slate-100" />
              </div>
            </div>
          </div>

          {/* Sales Summary */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">
                Sales Summary
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                A quick look at your store performance.
              </p>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Average Order Value
                  </span>

                  <CircleDollarSign size={17} className="text-emerald-600" />
                </div>

                <p className="mt-2 text-xl font-black text-slate-900">
                  GH₵ 0.00
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Conversion Rate
                  </span>

                  <TrendingUp size={17} className="text-emerald-600" />
                </div>

                <p className="mt-2 text-xl font-black text-slate-900">0%</p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Pending Orders</span>

                  <Package size={17} className="text-emerald-600" />
                </div>

                <p className="mt-2 text-xl font-black text-slate-900">0</p>
              </div>
            </div>

            <Link
              href="/dashboard/seller/orders"
              className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
            >
              View Seller Orders
              <ChevronRight size={17} />
            </Link>
          </div>
        </section>

        {/* Recent Sales */}
        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                Recent Sales
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your latest completed and pending sales.
              </p>
            </div>

            <Link
              href="/dashboard/seller/orders"
              className="flex w-fit items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View All
              <ChevronRight size={16} />
            </Link>
          </div>

          {/*recentSales.length === 0 ? (
            <div className="px-5 py-14 text-center sm:py-16">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-50">
                <ShoppingBag size={28} className="text-slate-300" />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">No sales yet</h3>

              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
                Once customers purchase your products, your recent sales will
                appear here.
              </p>

              <Link
                href="/dashboard/seller/products"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
              >
                Manage Products
                <ArrowUpRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {/*recentSales.map((sale) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between gap-4 p-5"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {sale.product}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Order #{sale.orderId} · {sale.date}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-slate-900">
                      GH₵ {sale.amount.toFixed(2)}
                    </p>

                    <span className="mt-1 inline-flex rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                      {sale.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )*/}
        </section>

        {/* Bottom Info */}
        <section className="mt-6 rounded-2xl bg-slate-900 p-6 text-white sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Seller Center
              </p>

              <h2 className="mt-1 text-xl font-bold">
                Keep your store growing.
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                Add quality products, keep your inventory updated, and provide a
                great experience for your customers.
              </p>
            </div>

            <Link
              href="/dashboard/seller/products"
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              Manage Products
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
