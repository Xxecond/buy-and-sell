"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  Download,
  RefreshCw,
  Search,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import HeaderCard from "@/components/cards/AdminHeroCard";
import { getAdminPayments, type AdminPayment } from "@/features/admin/services/admin";
import { queryKeys } from "@/lib/react-query/queryKeys";

const formatCurrency = (value: number | string) =>
  `GH₵ ${Number(value || 0).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const paymentStatusClass = (status?: string) => {
  switch (status?.toUpperCase()) {
    case "PAID":
      return "border-emerald-100 bg-emerald-50 text-emerald-700";
    case "PENDING":
      return "border-amber-100 bg-amber-50 text-amber-700";
    case "REFUNDED":
      return "border-violet-100 bg-violet-50 text-violet-700";
    case "FAILED":
      return "border-red-100 bg-red-50 text-red-600";
    default:
      return "border-slate-100 bg-slate-50 text-slate-600";
  }
};

export default function AdminPaymentsPage() {
  const [query, setQuery] = useState("");

  const { data = [], isLoading, error, refetch, isFetching } = useQuery({
    queryKey: queryKeys.admin.payments,
    queryFn: getAdminPayments,
    staleTime: 1000 * 60 * 2,
  });

  const filteredPayments = useMemo(() => {
    const text = query.trim().toLowerCase();

    if (!text) return data;

    return data.filter((payment) => {
      const haystack = [
        payment.buyer,
        payment.seller,
        payment.method,
        payment.reference,
        payment.status,
        String(payment.orderId),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(text);
    });
  }, [data, query]);

  const totalVolume = filteredPayments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const paidCount = filteredPayments.filter((item) => item.status === "PAID").length;
  const pendingCount = filteredPayments.filter((item) => item.status === "PENDING").length;

  return (
    <main className="min-h-full">
      <HeaderCard
        icon={CreditCard}
        title="Payments"
        description="Track payment activity, payout status, and transaction health across the marketplace."
        rightContent={
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void refetch()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10"
            >
              <RefreshCw size={15} className={isFetching ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-900 transition hover:bg-emerald-400"
            >
              <Download size={15} />
              Export
            </button>
          </div>
        }
      />

      {error ? (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Unable to load payments. Please try again.
        </div>
      ) : null}

      <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Volume",
            value: formatCurrency(totalVolume),
            description: "Filtered transactions",
            icon: Wallet,
            iconBg: "bg-emerald-50",
            iconColor: "text-emerald-700",
          },
          {
            label: "Paid",
            value: paidCount,
            description: "Successful payments",
            icon: CheckCircle2,
            iconBg: "bg-teal-50",
            iconColor: "text-teal-700",
          },
          {
            label: "Pending",
            value: pendingCount,
            description: "Awaiting confirmation",
            icon: Clock3,
            iconBg: "bg-amber-50",
            iconColor: "text-amber-600",
          },
          {
            label: "Failed / Refunded",
            value: filteredPayments.filter((item) => ["FAILED", "REFUNDED"].includes(item.status)).length,
            description: "Needs attention",
            icon: TriangleAlert,
            iconBg: "bg-red-50",
            iconColor: "text-red-600",
          },
        ].map(({ label, value, description, icon: Icon, iconBg, iconColor }) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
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

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Transactions</p>
            <h2 className="mt-2 text-xl font-black text-slate-900">Recent payouts and charges</h2>
          </div>

          <label className="relative block w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search buyer, seller, reference..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:bg-white"
            />
          </label>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-20 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-2 text-left text-sm">
              <thead>
                <tr className="text-slate-500">
                  <th className="px-3 py-2 font-semibold">Reference</th>
                  <th className="px-3 py-2 font-semibold">Buyer</th>
                  <th className="px-3 py-2 font-semibold">Seller</th>
                  <th className="px-3 py-2 font-semibold">Method</th>
                  <th className="px-3 py-2 font-semibold">Amount</th>
                  <th className="px-3 py-2 font-semibold">Status</th>
                  <th className="px-3 py-2 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment: AdminPayment) => (
                  <tr key={payment.id} className="rounded-2xl bg-slate-50 text-slate-700">
                    <td className="rounded-l-2xl px-3 py-3 font-semibold text-slate-900">{payment.reference}</td>
                    <td className="px-3 py-3">{payment.buyer}</td>
                    <td className="px-3 py-3">{payment.seller}</td>
                    <td className="px-3 py-3">{payment.method}</td>
                    <td className="px-3 py-3 font-semibold text-slate-900">{formatCurrency(payment.amount)}</td>
                    <td className="px-3 py-3">
                      <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold ${paymentStatusClass(payment.status)}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td className="rounded-r-2xl px-3 py-3">{formatDate(payment.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredPayments.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
                No payment records match your search.
              </div>
            ) : null}
          </div>
        )}
      </section>
    </main>
  );
}
