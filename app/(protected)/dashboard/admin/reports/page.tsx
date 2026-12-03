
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

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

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

const revenueChartConfig = {
  revenue: {
    label: "Revenue",
    color: "var(--chart-1)",
  },
  orders: {
    label: "Orders",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const categoryChartConfig = {
  value: {
    label: "Sales share",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const sellerChartConfig = {
  revenue: {
    label: "Revenue",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const categoryColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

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

  const totalOrders = dailyRevenue.reduce(
    (total, item) => total + Number(item.orders || 0),
    0,
  );

  const revenueChartData = dailyRevenue.map((item) => ({
    label: item.label,
    revenue: Number(item.revenue) || 0,
    orders: Number(item.orders) || 0,
  }));

  const categoryChartData = categoryBreakdown.map((item, index) => ({
    name: item.name,
    value: Number(item.value) || 0,
    fill: categoryColors[index % categoryColors.length],
  }));

  const sellerChartData = topSellers.map((seller) => ({
    name: seller.name,
    revenue: Number(seller.revenue) || 0,
    orders: Number(seller.orders) || 0,
  }));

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
      <section className="grid min-w-0 gap-5 xl:grid-cols-[1.4fr_0.8fr]">
        {/* Revenue overview */}
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              Revenue overview
            </h2>
            <p className="text-sm text-slate-500">Last 7 days</p>
          </div>

          {/* Only the chart scrolls horizontally */}
          <div className="w-full overflow-x-auto">
            {isLoading ? (
              <div className="grid h-64 min-w-[600px] grid-cols-7 items-end gap-3">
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
              <div className="min-w-[600px]">
                <ChartContainer
                  config={revenueChartConfig}
                  className="h-64 w-full"
                >
                  <BarChart
                    accessibilityLayer
                    data={revenueChartData}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />

                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={10}
                      fontSize={11}
                    />

                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      fontSize={11}
                      tickFormatter={(value) =>
                        `₵${Number(value).toLocaleString("en-GH")}`
                      }
                    />

                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          formatter={(value, name) =>
                            name === "revenue"
                              ? formatCurrency(Number(value))
                              : formatNumber(Number(value))
                          }
                        />
                      }
                    />

                    <Bar
                      dataKey="revenue"
                      fill="var(--color-revenue)"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ChartContainer>
              </div>
            )}
          </div>
        </div>

        {/* Marketplace summary */}
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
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
              <p className="text-xs font-medium text-slate-500">
                Refund rate
              </p>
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
      <section className="grid min-w-0 gap-5 xl:grid-cols-2">
        {/* Sales by category */}
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <h2 className="text-lg font-bold text-slate-900">
            Sales by category
          </h2>

          <div className="mt-4">
            {isLoading ? (
              <div className="h-64 animate-pulse rounded-lg bg-slate-100" />
            ) : categoryChartData.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                No category data available.
              </p>
            ) : (
              <ChartContainer
                config={categoryChartConfig}
                className="mx-auto h-64 w-full"
              >
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    strokeWidth={2}
                  >
                    {categoryChartData.map((category) => (
                      <Cell key={category.name} fill={category.fill} />
                    ))}
                  </Pie>

                  <ChartTooltip
                    content={<ChartTooltipContent nameKey="name" />}
                  />

                  <ChartLegend
                    content={<ChartLegendContent nameKey="name" />}
                  />
                </PieChart>
              </ChartContainer>
            )}
          </div>
        </div>

        {/* Top sellers */}
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <h2 className="text-lg font-bold text-slate-900">Top sellers</h2>

          <div className="mt-4">
            {isLoading ? (
              <div className="h-64 animate-pulse rounded-lg bg-slate-100" />
            ) : sellerChartData.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                No seller data available.
              </p>
            ) : (
              <ChartContainer
                config={sellerChartConfig}
                className="h-64 w-full"
              >
                <BarChart
                  accessibilityLayer
                  data={sellerChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 15, left: 5, bottom: 5 }}
                >
                  <CartesianGrid horizontal={false} />

                  <XAxis
                    type="number"
                    dataKey="revenue"
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                    tickFormatter={(value) =>
                      `₵${Number(value).toLocaleString("en-GH")}`
                    }
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    width={90}
                    fontSize={11}
                  />

                  <ChartTooltip
                    cursor={false}
                    content={
                      <ChartTooltipContent
                        formatter={(value) => formatCurrency(Number(value))}
                      />
                    }
                  />

                  <Bar
                    dataKey="revenue"
                    fill="var(--color-revenue)"
                    radius={[0, 5, 5, 0]}
                  />
                </BarChart>
              </ChartContainer>
            )}
          </div>
        </div>
      </section>

      {/* Modal */}
      {showModal && (
        <Modal
          message={modalMessage}
          singleButton={true}
          open={true}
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
