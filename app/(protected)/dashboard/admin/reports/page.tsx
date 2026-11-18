"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Download,
  TrendingUp,
  Wallet,
  Users,
  Percent,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import HeaderCard from "@/components/cards/AdminHeroCard";
import Modal from "@/components/ui/Modal";

import { getAdminReports } from "@/features/admin/services/admin";
import { queryKeys } from "@/lib/react-query/queryKeys";

const formatCurrency = (value: number) =>
  `GH₵ ${Number(value || 0).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatNumber = (value: number) =>
  Number(value || 0).toLocaleString("en-GH");

export default function AdminReportsPage() {
  const [modalMessage, setModalMessage] = useState("");
  const [showModal, setShowModal] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.admin.reports,
    queryFn: getAdminReports,
    staleTime: 1000 * 60 * 2,
  });

  useEffect(() => {
    if (isError) {
      setModalMessage(
        error instanceof Error ? error.message : "Failed to load reports.",
      );
      setShowModal(true);
    }
  }, [isError, error]);

  const summary = data?.summary;

  const dailyRevenue = data?.dailyRevenue ?? [];
  const categoryBreakdown = data?.categoryBreakdown ?? [];
  const topSellers = data?.topSellers ?? [];

  const statCards = [
    {
      label: "Gross sales",
      value: formatCurrency(summary?.grossSales ?? 0),
      icon: Wallet,
      color: "text-emerald-700",
      bg: "bg-emerald-50",
    },
    {
      label: "Net revenue",
      value: formatCurrency(summary?.netRevenue ?? 0),
      icon: TrendingUp,
      color: "text-blue-700",
      bg: "bg-blue-50",
    },
    {
      label: "Average order",
      value: formatCurrency(summary?.avgOrderValue ?? 0),
      icon: Percent,
      color: "text-violet-700",
      bg: "bg-violet-50",
    },
    {
      label: "Conversion rate",
      value: `${Number(summary?.conversionRate ?? 0).toFixed(1)}%`,
      icon: Users,
      color: "text-amber-700",
      bg: "bg-amber-50",
    },
  ];

  const maxRevenue = Math.max(
    ...dailyRevenue.map((item) => Number(item.revenue) || 0),
    1,
  );

  const totalOrders = dailyRevenue.reduce(
    (total, item) => total + Number(item.orders || 0),
    0,
  );

  const downloadReport = () => {
    if (!data) return;

    const rows = [
      ["Section", "Name", "Revenue / Value", "Orders"],
      ...dailyRevenue.map((item) => [
        "Daily Revenue",
        item.label,
        item.revenue,
        item.orders,
      ]),
      ...categoryBreakdown.map((item) => [
        "Category",
        item.name,
        `${item.value}%`,
        "",
      ]),
      ...topSellers.map((item) => [
        "Top Seller",
        item.name,
        item.revenue,
        item.orders,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "shoply-admin-report.csv";
    link.click();

    URL.revokeObjectURL(url);

    setModalMessage("Report downloaded successfully.");
    setShowModal(true);
  };

  return (
    <main className="min-h-full space-y-6">
      <HeaderCard
        icon={BarChart3}
        title="Reports"
        description="Marketplace performance and sales overview."
        rightContent={
          <button
            type="button"
            onClick={downloadReport}
            disabled={!data || isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={16} />
            Export
          </button>
        }
      />

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              Revenue overview
            </h2>
            <p className="text-sm text-slate-500">Last 7 days</p>
          </div>

          {isLoading ? (
            <div className="grid h-64 grid-cols-7 items-end gap-3">
              {Array.from({ length: 7 }).map((_, index) => (
                <div
                  key={index}
                  className="h-20 animate-pulse rounded-t-lg bg-slate-100"
                />
              ))}
            </div>
          ) : dailyRevenue.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No revenue data available.
            </div>
          ) : (
            <div className="grid h-64 grid-cols-7 items-end gap-2 sm:gap-4">
              {dailyRevenue.map((item) => (
                <div
                  key={item.label}
                  className="flex h-full min-w-0 flex-col justify-end gap-2"
                >
                  <p className="truncate text-center text-[10px] text-slate-500">
                    {item.orders}
                  </p>

                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-emerald-600 to-emerald-400"
                    style={{
                      height: `${Math.max(
                        (Number(item.revenue) / maxRevenue) * 100,
                        item.revenue > 0 ? 3 : 0,
                      )}%`,
                    }}
                    title={`${item.label}: ${formatCurrency(item.revenue)}`}
                  />

                  <p className="truncate text-center text-[10px] font-medium text-slate-500">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <h2 className="text-lg font-bold text-slate-900">
            Marketplace summary
          </h2>

          <div className="mt-4 space-y-3">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-500">
                Total revenue
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {formatCurrency(summary?.totalRevenue ?? 0)}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-500">Refund rate</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {Number(summary?.refundRate ?? 0).toFixed(1)}%
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-500">
                Orders (last 7 days)
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {formatNumber(totalOrders)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories and Sellers */}
      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <h2 className="text-lg font-bold text-slate-900">
            Sales by category
          </h2>

          <div className="mt-4 space-y-4">
            {categoryBreakdown.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                No category data available.
              </p>
            ) : (
              categoryBreakdown.map((category) => (
                <div key={category.name}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-medium text-slate-700">
                      {category.name}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {category.value}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{
                        width: `${Math.min(
                          Math.max(Number(category.value) || 0, 0),
                          100,
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <h2 className="text-lg font-bold text-slate-900">Top sellers</h2>

          <div className="mt-4 space-y-3">
            {topSellers.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                No seller data available.
              </p>
            ) : (
              topSellers.map((seller, index) => (
                <div
                  key={seller.name}
                  className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-sm font-bold text-emerald-700">
                      {index + 1}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {seller.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {seller.orders} orders
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 text-sm font-bold text-slate-900">
                    {formatCurrency(seller.revenue)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Modal */}
      {showModal && (
        <Modal
          message={modalMessage}
          singleButton
          onConfirm={() => setShowModal(false)}
        />
      )}

      {isError && (
        <button
          type="button"
          onClick={() => refetch()}
          className="text-sm font-semibold text-emerald-700 hover:underline"
        >
          Retry loading reports
        </button>
      )}
    </main>
  );
}
