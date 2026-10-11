"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  ArrowUpRight,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  UserRound,
  BarChart3,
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
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getSellerRequests();
      setRequests(data ?? []);
    } catch (err) {
      console.error("Failed to load seller requests:", err);
      setError("Unable to load seller applications. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => {
      setNotice("");
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [notice]);

  const handle = async (id: number, action: "approve" | "reject") => {
    setActionId(id);
    setError("");
    setNotice("");

    try {
      if (action === "approve") {
        await approveSellerRequest(id);
      } else {
        await rejectSellerRequest(id);
      }

      setRequests((previous) =>
        previous.map((request) =>
          request.id === id
            ? {
                ...request,
                status: action === "approve" ? "APPROVED" : "REJECTED",
              }
            : request,
        ),
      );

      setNotice(
        action === "approve"
          ? "Seller application approved successfully."
          : "Seller application rejected successfully.",
      );
    } catch (err) {
      console.error(`Failed to ${action} seller request:`, err);
      setError(
        action === "approve"
          ? "Unable to approve this application. Please try again."
          : "Unable to reject this application. Please try again.",
      );
    } finally {
      setActionId(null);
    }
  };

  const stats = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter((request) => request.status === "PENDING")
        .length,
      approved: requests.filter((request) => request.status === "APPROVED")
        .length,
      rejected: requests.filter((request) => request.status === "REJECTED")
        .length,
    }),
    [requests],
  );

  const filtered = requests.filter(
    (request) => filter === "ALL" || request.status === filter,
  );

  const filters: {
    key: Filter;
    label: string;
    count: number;
  }[] = [
    { key: "PENDING", label: "Pending", count: stats.pending },
    { key: "APPROVED", label: "Approved", count: stats.approved },
    { key: "REJECTED", label: "Rejected", count: stats.rejected },
    { key: "ALL", label: "All Requests", count: stats.total },
  ];

  const statCards = [
    {
      icon: Users,
      label: "Total Requests",
      value: stats.total,
      description: "All seller applications",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      icon: Clock,
      label: "Pending Requests",
      value: stats.pending,
      description: "Awaiting your decision",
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

  const getStatusStyles = (status: SellerRequest["status"]) => {
    switch (status) {
      case "PENDING":
        return "border-amber-100 bg-amber-50 text-amber-700";
      case "APPROVED":
        return "border-emerald-100 bg-emerald-50 text-emerald-700";
      case "REJECTED":
        return "border-red-100 bg-red-50 text-red-600";
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="min-h-full space-y-7">
      {/* Page Header */}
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
              Review seller applications, evaluate business information, and
              manage who can sell on your marketplace.
            </p>
          </div>

          <div className="hidden shrink-0 sm:flex">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Application Status
              </p>

              <div className="mt-2 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />

                <span className="text-sm font-semibold text-white">
                  {stats.pending > 0
                    ? `${stats.pending} Pending Review`
                    : "All Requests Reviewed"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Notifications */}
      {notice && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <p className="font-medium">{notice}</p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <p className="flex-1">{error}</p>

          <button
            type="button"
            onClick={() => void loadRequests()}
            className="shrink-0 font-bold underline underline-offset-2 hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      {loading ? (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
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
        </section>
      ) : (
        <section>
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Platform Snapshot
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
              Seller Application Statistics
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {statCards.map(
              ({
                icon: Icon,
                label,
                value,
                description,
                iconBg,
                iconColor,
              }) => (
                <div
                  key={label}
                  className="group rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
                    >
                      <Icon size={18} className={iconColor} />
                    </div>

                    <ArrowUpRight
                      size={15}
                      className="text-slate-300 transition group-hover:text-emerald-500"
                    />
                  </div>

                  <p className="mt-5 truncate text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                    {value}
                  </p>

                  <p className="mt-1 text-xs font-semibold text-slate-700">
                    {label}
                  </p>

                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {description}
                  </p>
                </div>
              ),
            )}
          </div>
        </section>
      )}

      {/* Seller Applications */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Seller Management
          </p>

          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
            Manage Applications
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Review business details and approve or reject pending applications.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-5 overflow-x-auto rounded-2xl border border-slate-100 bg-white p-2 shadow-sm">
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
        </div>

        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-bold text-slate-800">{filtered.length}</span>{" "}
            of{" "}
            <span className="font-bold text-slate-800">{requests.length}</span>{" "}
            applications
          </p>

          <button
            type="button"
            onClick={() => void loadRequests()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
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

                <div className="mt-5 h-20 animate-pulse rounded-xl bg-slate-50" />

                <div className="mt-5 flex gap-3">
                  <div className="h-10 flex-1 animate-pulse rounded-xl bg-slate-100" />
                  <div className="h-10 flex-1 animate-pulse rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error && requests.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
              <AlertCircle size={25} className="text-red-500" />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              Could not load applications
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Check your connection and try again.
            </p>

            <button
              type="button"
              onClick={() => void loadRequests()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-14 text-center shadow-sm sm:py-16">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50">
              <Clock size={25} className="text-slate-300" />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              {filter === "ALL"
                ? "No applications yet"
                : `No ${filter.toLowerCase()} applications`}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {filter === "PENDING"
                ? "There are currently no seller applications waiting for your review."
                : filter === "APPROVED"
                  ? "No seller applications have been approved yet."
                  : filter === "REJECTED"
                    ? "No seller applications have been rejected."
                    : "Seller applications will appear here when users apply."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {filtered.map((request) => {
              const isProcessing = actionId === request.id;

              return (
                <article
                  key={request.id}
                  className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-md"
                >
                  <div className="p-5 sm:p-6">
                    {/* Card Header */}
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                        <Store size={21} className="text-emerald-700" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start gap-2">
                          <h3 className="min-w-0 flex-1 break-words text-base font-bold text-slate-900 sm:text-lg">
                            {request.businessName}
                          </h3>

                          <span
                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${getStatusStyles(request.status)}`}
                          >
                            {request.status === "PENDING" && (
                              <Clock size={11} />
                            )}

                            {request.status === "APPROVED" && (
                              <CheckCircle size={11} />
                            )}

                            {request.status === "REJECTED" && (
                              <XCircle size={11} />
                            )}

                            {request.status}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                          Seller access application
                        </p>

                        <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                          <CalendarDays size={13} />
                          Submitted {formatDate(request.createdAt)}
                        </p>
                      </div>
                    </div>

                    {/* Applicant Details */}
                    <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                      <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                        Applicant Information
                      </p>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white">
                            <UserRound size={16} className="text-emerald-600" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-400">
                              Full Name
                            </p>

                            <p className="truncate text-sm font-semibold text-slate-700">
                              {request.user?.name || "Unknown user"}
                            </p>
                          </div>
                        </div>

                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white">
                            <Mail size={16} className="text-emerald-600" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-400">
                              Email Address
                            </p>

                            <p className="truncate text-sm font-semibold text-slate-700">
                              {request.user?.email || "No email provided"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Business Information */}
                    <div className="mt-4">
                      <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                        Business Information
                      </p>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-100 p-3">
                          <BriefcaseBusiness
                            size={17}
                            className="shrink-0 text-slate-400"
                          />

                          <div className="min-w-0">
                            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                              Business Type
                            </p>

                            <p className="truncate text-sm font-semibold text-slate-700">
                              {request.businessType || "Not specified"}
                            </p>
                          </div>
                        </div>

                        <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-100 p-3">
                          <Phone
                            size={17}
                            className="shrink-0 text-slate-400"
                          />

                          <div className="min-w-0">
                            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                              Phone Number
                            </p>

                            <p className="truncate text-sm font-semibold text-slate-700">
                              {request.phone || "Not provided"}
                            </p>
                          </div>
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

                    {/* Business Description */}
                    {request.description && (
                      <div className="mt-4">
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                          Business Description
                        </p>

                        <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                          <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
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
                          onClick={() => void handle(request.id, "approve")}
                          disabled={actionId !== null}
                          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing ? (
                            <RefreshCw size={16} className="animate-spin" />
                          ) : (
                            <CheckCircle size={17} />
                          )}

                          {isProcessing ? "Processing..." : "Approve"}
                        </button>

                        <button
                          type="button"
                          onClick={() => void handle(request.id, "reject")}
                          disabled={actionId !== null}
                          className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing ? (
                            <RefreshCw size={16} className="animate-spin" />
                          ) : (
                            <XCircle size={17} />
                          )}
                          Reject
                        </button>
                      </div>
                    )}

                    {/* Completed Decision */}
                    {request.status !== "PENDING" && (
                      <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                        {request.status === "APPROVED" ? (
                          <CheckCircle2
                            size={15}
                            className="text-emerald-600"
                          />
                        ) : (
                          <XCircle size={15} className="text-red-500" />
                        )}

                        <span>
                          Application{" "}
                          {request.status === "APPROVED"
                            ? "approved"
                            : "rejected"}
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
