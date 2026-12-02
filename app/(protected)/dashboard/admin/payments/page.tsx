"use client";
import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  CreditCard,
  RefreshCw,
  Search,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import HeaderCard from "@/components/cards/AdminHeroCard";
import Modal from "@/components/ui/Modal";
import {
  getAdminPayments,
  type AdminPayment,
} from "@/features/admin/services/admin";
import { queryKeys } from "@/lib/react-query/queryKeys";
import { Input } from "@/components/ui/input";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  Table,
  TableRow,
} from "@/components/ui/table";
const formatCurrency = (value: number | string) =>
  `GH₵ ${Number(value || 0).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
const statusStyles: Record<string, string> = {
  PAID: "bg-emerald-50 text-emerald-700",
  PENDING: "bg-amber-50 text-amber-700",
  REFUNDED: "bg-violet-50 text-violet-700",
  FAILED: "bg-red-50 text-red-600",
};
export default function AdminPaymentsPage() {
  const [search, setSearch] = useState("");
  const [showError, setShowError] = useState(false);
  const {
    data = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.admin.payments,
    queryFn: getAdminPayments,
    staleTime: 1000 * 60 * 2,
  });
  useEffect(() => {
    if (error) setShowError(true);
  }, [error]);
  const filteredPayments = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return data;
    return data.filter((payment) =>
      [
        payment.reference,
        payment.buyer,
        payment.seller,
        payment.method,
        payment.status,
        payment.orderId,
      ]
        .join(" ")
        .toLowerCase()
        .includes(value),
    );
  }, [data, search]);
  const stats = [
    {
      label: "Total Volume",
      value: formatCurrency(
        data.reduce((sum, item) => sum + Number(item.amount || 0), 0),
      ),
      icon: Wallet,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Paid",
      value: data.filter((item) => item.status === "PAID").length,
      icon: CheckCircle2,
      color: "text-teal-600 bg-teal-50",
    },
    {
      label: "Pending",
      value: data.filter((item) => item.status === "PENDING").length,
      icon: Clock3,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Failed / Refunded",
      value: data.filter((item) =>
        ["FAILED", "REFUNDED"].includes(item.status.toUpperCase()),
      ).length,
      icon: TriangleAlert,
      color: "text-red-600 bg-red-50",
    },
  ];
  return (
    <main className="min-h-full">
      <HeaderCard
        icon={CreditCard}
        title="Payments"
        description="Manage marketplace transactions."
        rightContent={
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="flex items-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-sm text-white transition hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw size={15} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        }
      />
      {/* Summary */}
      <section className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${color}`}
            >
              <Icon size={19} />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-bold text-slate-900">{value}</p>
              <p className="text-xs font-medium text-slate-500 md:text-sm">
                {label}
              </p>
            </div>
          </div>
        ))}
      </section>
      {/* Transactions */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-bold text-slate-900">Transactions</h2>
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <Input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>
        </div>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-14 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[750px] text-sm">
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  {[
                    "Reference",
                    "Buyer",
                    "Seller",
                    "Method",
                    "Amount",
                    "Status",
                    "Date",
                  ].map((heading) => (
                    <TableHead
                      key={heading}
                      className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500"
                    >
                      {heading}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredPayments.map((payment: AdminPayment) => (
                  <TableRow
                    key={payment.id}
                    className="text-slate-600 hover:bg-slate-50"
                  >
                    <TableCell className="px-6 py-4 font-semibold text-slate-800">
                      {payment.reference}
                    </TableCell>

                    <TableCell className="px-6 py-4">{payment.buyer}</TableCell>

                    <TableCell className="px-6 py-4">
                      {payment.seller}
                    </TableCell>

                    <TableCell className="px-6 py-4">
                      {payment.method}
                    </TableCell>

                    <TableCell className="px-6 py-4 font-semibold text-slate-800">
                      {formatCurrency(payment.amount)}
                    </TableCell>

                    <TableCell className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[payment.status.toUpperCase()] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </TableCell>

                    <TableCell className="px-6 py-4 text-xs text-slate-500">
                      {formatDate(payment.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {filteredPayments.length === 0 && (
              <div className="py-12 text-center text-sm text-slate-500">
                {search
                  ? "No matching transactions."
                  : "No transactions available."}
              </div>
            )}
          </div>
        )}
      </section>
      {/* Error Modal */}
      {showError && (
        <Modal
          message="Unable to load payments. Please try again."
          singleButton={true}
          open={true}
          onConfirm={() => {
            setShowError(false);
            void refetch();
          }}
        />
      )}
    </main>
  );
}
