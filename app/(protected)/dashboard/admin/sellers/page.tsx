"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CheckCircle,
  Clock,
  Mail,
  MapPin,
  Phone,
  Store,
  User,
  Users,
  X,
  XCircle,
  ArrowUpRight,
  UserPlus,
  RefreshCw,
  ShieldCheck,
  BarChart3,
} from "lucide-react";

import { useSellerRequests } from "@/features/seller/hooks/useSellerRequests";
import {
  updateSellerRequest,
  type SellerRequest,
  type SellerRequestStatus,
} from "@/features/seller/services/seller";

type Filter = "ALL" | SellerRequestStatus;

export default function AdminSellersPage() {
  const { data: requests = [], isLoading: loading, error } = useSellerRequests();
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<Filter>("PENDING");
  const [notice, setNotice] = useState("");

  const handleDecision = async (id: number, status: "APPROVED" | "REJECTED") => {
    try {
      setProcessingId(id);
      setNotice("");

      await updateSellerRequest(id, status);

      setNotice(
        status === "APPROVED"
          ? "Seller application approved successfully."
          : "Seller application rejected successfully.",
      );
    } catch (err) {
      console.error("Failed to update seller request:", err);
    } finally {
      setProcessingId(null);
    }
  };

  const stats = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter((request) => request.status === "PENDING").length,
      approved: requests.filter((request) => request.status === "APPROVED").length,
      rejected: requests.filter((request) => request.status === "REJECTED").length,
    }),
    [requests],
  );

  const filteredRequests = requests.filter(
    (request) => filter === "ALL" || request.status === filter,
  );

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: "PENDING", label: "Pending", count: stats.pending },
    { key: "APPROVED", label: "Approved", count: stats.approved },
    { key: "REJECTED", label: "Rejected", count: stats.rejected },
    { key: "ALL", label: "All Requests", count: stats.total },
  ];

  const statCards = [
    {
      icon: Users,
      label: "Total Applications",
      value: stats.total,
      description: "All seller applications",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      icon: Clock,
      label: "Pending Requests",
      value: stats.pending,
      description: "Awaiting a decision",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
    },
    {
      icon: CheckCircle,
      label: "Approved Sellers",
      value: stats.approved,
      description: "Approved applications",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
    },
    {
      icon: XCircle,
      label: "Rejected Requests",
      value: stats.rejected,
      description: "Rejected applications",
      iconBg: "bg-red-50",
      iconColor: "text-red-600",
    },
  ];

  const getStatusStyles = (status: SellerRequestStatus) => {
    switch (status) {
      case "PENDING":
        return {
          badge: "border-amber-100 bg-amber-50 text-amber-700",
          icon: "text-amber-600",
        };
      case "APPROVED":
        return {
          badge: "border-emerald-100 bg-emerald-50 text-emerald-700",
          icon: "text-emerald-600",
        };
      case "REJECTED":
        return {
          badge: "border-red-100 bg-red-50 text-red-600",
          icon: "text-red-500",
        };
    }
  };

  const formatDate = (date: string) => {
    if (Number.isNaN(Date.parse(date))) {
      return "Date unavailable";
    }

    return new Date(date).toLocaleDateString("en-GH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <main className="min-h-full w-full min-w-0">
        <section className="mb-7 animate-pulse overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-7 sm:px-7 sm:py-8 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 shrink-0 rounded-xl bg-white/10" />

            <div className="min-w-0 flex-1 space-y-3">
              <div className="h-3 w-32 rounded bg-white/10" />
              <div className="h-7 w-48 max-w-full rounded bg-white/10" />
              <div className="h-4 w-full max-w-md rounded bg-white/10" />
            </div>
          </div>
        </section>

        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
              <div className="mt-5 h-7 w-20 animate-pulse rounded-lg bg-slate-100" />
              <div className="mt-2 h-3 w-28 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-2xl border border-slate-100 bg-white shadow-sm"
            />
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-full space-y-7">
      <section className="mb-7 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15">
                <Store size={17} className="text-emerald-400" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Admin Center
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              Seller Requests
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Review seller applications, evaluate business information, and manage who can sell on your marketplace.
            </p>
          </div>
          <div className="hidden shrink-0 sm:flex">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Application Status
              </p>
              <div className="mt-2 flex items-center gap-3">
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="text-sm font-semibold text-white">Live review queue</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Unable to load seller applications. Please try again.
        </div>
      ) : null}

      {notice ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {notice}
        </div>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ icon: Icon, label, value, description, iconBg, iconColor }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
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
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Filter</p>
            <h2 className="mt-2 text-xl font-black text-slate-900">Request Queue</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  filter === item.key
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item.label} ({item.count})
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredRequests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <p className="text-sm text-slate-500">No seller applications match this filter.</p>
            </div>
          ) : (
            filteredRequests.map((request) => {
              const statusStyles = getStatusStyles(request.status);

              return (
                <article key={request.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                          <UserPlus size={18} className="text-emerald-700" />
                        </div>
                        <div>
                          <h3 className="text-base font-black text-slate-900">{request.businessName}</h3>
                          <p className="text-xs text-slate-500">{request.businessType}</p>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <User size={15} className="text-slate-400" />
                          <span>{request.user?.name ?? "Unknown applicant"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail size={15} className="text-slate-400" />
                          <span>{request.user?.email ?? "No email provided"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Phone size={15} className="text-slate-400" />
                          <span>{request.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600 sm:col-span-2 xl:col-span-3">
                          <MapPin size={15} className="text-slate-400" />
                          <span>{request.address}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600 sm:col-span-2 xl:col-span-3">
                          <Clock size={15} className="text-slate-400" />
                          <span>Submitted on {formatDate(request.createdAt)}</span>
                        </div>
                      </div>

                      <div className="mt-4 max-w-3xl rounded-xl border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-600">
                        {request.description}
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 xl:min-w-[180px] xl:items-end">
                      <span className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-bold ${statusStyles.badge}`}>
                        {request.status}
                      </span>

                      {request.status === "PENDING" ? (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={processingId === request.id}
                            onClick={() => void handleDecision(request.id, "APPROVED")}
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                          >
                            <Check size={14} />
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={processingId === request.id}
                            onClick={() => void handleDecision(request.id, "REJECTED")}
                            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                          >
                            <X size={14} />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">Already reviewed</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}
