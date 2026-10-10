"use client";
import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  Store,
  Mail,
  Phone,
  CalendarDays,
  BriefcaseBusiness,
  Users,
  MapPin,
} from "lucide-react";
import {
  getSellerRequests,
  approveSellerRequest,
  rejectSellerRequest,
  type SellerRequest,
} from "@/features/seller/services/seller";
type Filter = "ALL" | "PENDING" | "APPROVED" | "REJECTED";
export default function AdminSellerRequestsPage() {
  const [requests, setRequests] = useState<SellerRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<number | null>(null);
  const [filter, setFilter] = useState<Filter>("PENDING");
  useEffect(() => {
    const loadRequests = async () => {
      try {
        const data = await getSellerRequests();
        setRequests(data ?? []);
      } catch (error) {
        console.error("Failed to load seller requests:", error);
      } finally {
        setLoading(false);
      }
    };
    loadRequests();
  }, []);
  const handle = async (id: number, action: "approve" | "reject") => {
    setActionId(id);
    try {
      if (action === "approve") {
        await approveSellerRequest(id);
      } else {
        await rejectSellerRequest(id);
      }
      setRequests((prev) =>
        prev.map((request) =>
          request.id === id
            ? {
                ...request,
                status: action === "approve" ? "APPROVED" : "REJECTED",
              }
            : request,
        ),
      );
    } catch (error) {
      console.error(`Failed to ${action} seller request:`, error);
    } finally {
      setActionId(null);
    }
  };
  const stats = useMemo(() => {
    return {
      total: requests.length,
      pending: requests.filter((request) => request.status === "PENDING")
        .length,
      approved: requests.filter((request) => request.status === "APPROVED")
        .length,
      rejected: requests.filter((request) => request.status === "REJECTED")
        .length,
    };
  }, [requests]);
  const filtered = requests.filter(
    (request) => filter === "ALL" || request.status === filter,
  );
  const filters: {
    key: Filter;
    label: string;
    count: number;
  }[] = [
    {
      key: "PENDING",
      label: "Pending",
      count: stats.pending,
    },
    {
      key: "APPROVED",
      label: "Approved",
      count: stats.approved,
    },
    {
      key: "REJECTED",
      label: "Rejected",
      count: stats.rejected,
    },
    {
      key: "ALL",
      label: "All Requests",
      count: stats.total,
    },
  ];
  const getStatusStyles = (status: SellerRequest["status"]) => {
    switch (status) {
      case "PENDING":
        return {
          badge: "bg-amber-50 text-amber-700 border-amber-100",
          icon: "text-amber-600",
        };
      case "APPROVED":
        return {
          badge: "bg-emerald-50 text-emerald-700 border-emerald-100",
          icon: "text-emerald-600",
        };
      case "REJECTED":
        return {
          badge: "bg-red-50 text-red-600 border-red-100",
          icon: "text-red-500",
        };
    }
  };
  return (
    <div className="min-h-full bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* Header */}
        <section className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-emerald-100/60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 right-28 h-32 w-32 rounded-full bg-teal-100/50 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100">
                <Store size={27} className="text-emerald-700" />
              </div>
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Seller Management
                </p>
                <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Seller Requests
                </h1>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  Review and manage applications from users who want to become
                  sellers on your marketplace.
                </p>
              </div>
            </div>
            <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
              <Users size={16} className="text-emerald-600" />
              <span>
                {stats.total}{" "}
                {stats.total === 1 ? "application" : "applications"}
              </span>
            </div>
          </div>
        </section>
        {/* Stats */}
        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                <Users size={19} className="text-slate-600" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Total
              </span>
            </div>
            <p className="mt-4 text-2xl font-black text-slate-900">
              {stats.total}
            </p>
            <p className="mt-1 text-xs text-slate-500">All applications</p>
          </div>
          <div className="rounded-2xl border border-amber-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
                <Clock size={19} className="text-amber-600" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wide text-amber-600">
                Review
              </span>
            </div>
            <p className="mt-4 text-2xl font-black text-slate-900">
              {stats.pending}
            </p>
            <p className="mt-1 text-xs text-slate-500">Awaiting decision</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <CheckCircle size={19} className="text-emerald-600" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                Approved
              </span>
            </div>
            <p className="mt-4 text-2xl font-black text-slate-900">
              {stats.approved}
            </p>
            <p className="mt-1 text-xs text-slate-500">Active sellers</p>
          </div>
          <div className="rounded-2xl border border-red-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
                <XCircle size={19} className="text-red-500" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wide text-red-500">
                Rejected
              </span>
            </div>
            <p className="mt-4 text-2xl font-black text-slate-900">
              {stats.rejected}
            </p>
            <p className="mt-1 text-xs text-slate-500">Not approved</p>
          </div>
        </section>
        {/* Filters */}
        <section className="mb-6 overflow-x-auto rounded-2xl border border-slate-100 bg-white p-2 shadow-sm">
          <div className="flex min-w-max gap-1">
            {filters.map((item) => {
              const active = filter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFilter(item.key)}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition sm:px-4 ${
                    active
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  {item.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
        {/* Content */}
        {loading ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex gap-4">
                  <div className="h-12 w-12 shrink-0 animate-pulse rounded-xl bg-slate-100" />
                  <div className="flex-1 space-y-3">
                    <div className="h-5 w-2/5 animate-pulse rounded bg-slate-100" />
                    <div className="h-4 w-3/5 animate-pulse rounded bg-slate-100" />
                    <div className="h-3 w-4/5 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
                <div className="mt-5 h-16 animate-pulse rounded-xl bg-slate-50" />
                <div className="mt-5 flex gap-3">
                  <div className="h-10 flex-1 animate-pulse rounded-xl bg-slate-100" />
                  <div className="h-10 flex-1 animate-pulse rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <section className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm sm:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-50">
              <Clock size={36} className="text-slate-300" />
            </div>
            <h2 className="mt-5 text-lg font-bold text-slate-900 sm:text-xl">
              No {filter === "ALL" ? "" : filter.toLowerCase()} requests
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {filter === "PENDING"
                ? "There are currently no seller applications waiting for your review."
                : filter === "APPROVED"
                  ? "No seller applications have been approved yet."
                  : filter === "REJECTED"
                    ? "No seller applications have been rejected."
                    : "No seller applications have been submitted yet."}
            </p>
          </section>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {filtered.map((request) => {
              const statusStyles = getStatusStyles(request.status);
              const isProcessing = actionId === request.id;
              return (
                <article
                  key={request.id}
                  className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:border-emerald-100 hover:shadow-md"
                >
                  <div className="p-5 sm:p-6">
                    {/* Card Header */}
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                        <Store size={21} className="text-emerald-700" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start gap-2">
                          <h2 className="min-w-0 flex-1 text-base font-bold text-slate-900 sm:text-lg">
                            {request.businessName}
                          </h2>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusStyles.badge}`}
                          >
                            {request.status === "PENDING" && (
                              <Clock size={11} className={statusStyles.icon} />
                            )}
                            {request.status === "APPROVED" && (
                              <CheckCircle
                                size={11}
                                className={statusStyles.icon}
                              />
                            )}
                            {request.status === "REJECTED" && (
                              <XCircle
                                size={11}
                                className={statusStyles.icon}
                              />
                            )}
                            {request.status}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                          Application for seller access
                        </p>
                      </div>
                    </div>
                    {/* Applicant */}
                    <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                      <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Applicant
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white">
                            <Users size={15} className="text-emerald-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-400">Name</p>
                            <p className="truncate text-sm font-semibold text-slate-700">
                              {request.user?.name || "Unknown user"}
                            </p>
                          </div>
                        </div>
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white">
                            <Mail size={15} className="text-emerald-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-400">Email</p>
                            <p className="truncate text-sm font-semibold text-slate-700">
                              {request.user?.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* Business Details */}
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div className="flex items-center gap-2.5 rounded-xl border border-slate-100 p-3">
                        <BriefcaseBusiness
                          size={16}
                          className="shrink-0 text-slate-400"
                        />
                        <div className="min-w-0">
                          <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                            Business Type
                          </p>
                          <p className="truncate text-sm font-semibold text-slate-700">
                            {request.businessType}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 rounded-xl border border-slate-100 p-3">
                        <Phone size={16} className="shrink-0 text-slate-400" />
                        <div className="min-w-0">
                          <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                            Phone
                          </p>
                          <p className="truncate text-sm font-semibold text-slate-700">
                            {request.phone}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 rounded-xl border border-slate-100 p-3">
                        <CalendarDays
                          size={16}
                          className="shrink-0 text-slate-400"
                        />
                        <div className="min-w-0">
                          <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                            Applied
                          </p>
                          <p className="truncate text-sm font-semibold text-slate-700">
                            {new Date(request.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    {/* Business Address */}
                    <div className="mt-3 flex items-start gap-3 rounded-xl border border-slate-100 bg-white p-4">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
                        <MapPin size={17} className="text-emerald-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                          Business Address
                        </p>
                        <p className="mt-1 break-words text-sm font-semibold leading-6 text-slate-700">
                          {request.address || "No address provided"}
                        </p>
                      </div>
                    </div>
                    {/* Description */}
                    {request.description && (
                      <div className="mt-4">
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                          Business Description
                        </p>
                        <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                          <p className="text-sm leading-6 text-slate-600">
                            {request.description}
                          </p>
                        </div>
                      </div>
                    )}
                    {/* Actions */}
                    {request.status === "PENDING" && (
                      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
                        <button
                          type="button"
                          onClick={() => handle(request.id, "approve")}
                          disabled={isProcessing}
                          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing ? (
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          ) : (
                            <CheckCircle size={17} />
                          )}
                          <span>
                            {isProcessing ? "Processing..." : "Approve"}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handle(request.id, "reject")}
                          disabled={isProcessing}
                          className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <XCircle size={17} />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
