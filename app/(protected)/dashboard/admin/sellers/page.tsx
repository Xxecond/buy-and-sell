"use client";

import { useEffect, useMemo, useState } from "react";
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

import {
  getSellerRequests,
  updateSellerRequest,
  type SellerRequest,
  type SellerRequestStatus,
} from "@/features/seller/services/seller";

type Filter = "ALL" | SellerRequestStatus;

export default function AdminSellersPage() {
  const [requests, setRequests] = useState<SellerRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<Filter>("PENDING");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const loadRequests = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getSellerRequests();
        setRequests(data ?? []);
      } catch (err) {
        console.error("Failed to load seller requests:", err);
        setError("Failed to load seller applications. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    void loadRequests();
  }, []);

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => {
      setNotice("");
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [notice]);

  const handleDecision = async (
    id: number,
    status: "APPROVED" | "REJECTED",
  ) => {
    try {
      setProcessingId(id);
      setError("");
      setNotice("");

      await updateSellerRequest(id, status);

      setRequests((previousRequests) =>
        previousRequests.map((request) =>
          request.id === id ? { ...request, status } : request,
        ),
      );

      setNotice(
        status === "APPROVED"
          ? "Seller application approved successfully."
          : "Seller application rejected successfully.",
      );
    } catch (err) {
      console.error("Failed to update seller request:", err);
      setError("Failed to update the application. Please try again.");
    } finally {
      setProcessingId(null);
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
    <main className="min-h-full w-full min-w-0">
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
              Review seller applications, manage approval decisions, and monitor
              businesses joining your marketplace.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
            <ShieldCheck size={21} className="text-emerald-400" />

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Seller Management
              </p>

              <p className="mt-1 text-sm font-semibold text-white">
                {stats.pending > 0
                  ? `${stats.pending} awaiting review`
                  : "All requests reviewed"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Notifications */}
      {notice && (
        <div
          role="status"
          className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle size={18} className="mt-0.5 shrink-0" />

          <p className="flex-1 font-medium">{notice}</p>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 transition hover:bg-emerald-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <XCircle size={18} className="mt-0.5 shrink-0" />

          <p className="flex-1">{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="rounded-lg p-1 transition hover:bg-red-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="mb-8">
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Platform Snapshot
          </p>

          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
            Seller Statistics
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {statCards.map(
            ({ icon: Icon, label, value, description, iconBg, iconColor }) => (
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

      {/* Status Filters */}
      <section className="mb-6">
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Application Management
          </p>

          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
            Filter Applications
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Choose a status to find the applications you need.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-sm">
          <div className="flex flex-wrap gap-1">
            {filters.map((item) => {
              const isActive = filter === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFilter(item.key)}
                  aria-pressed={isActive}
                  className={`flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-semibold transition sm:flex-none sm:px-5 sm:text-sm ${
                    isActive
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  <span>{item.label}</span>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isActive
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
      </section>

      {/* Applications */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Live Activity
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
              Seller Applications
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Review applicant information and make approval decisions.
            </p>
          </div>

          <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
            {filteredRequests.length}{" "}
            {filteredRequests.length === 1 ? "application" : "applications"}
          </span>
        </div>

        {filteredRequests.length === 0 ? (
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white px-5 py-14 text-center shadow-sm sm:py-20">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
              <Store size={30} className="text-emerald-600" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900 sm:text-xl">
              {filter === "ALL"
                ? "No seller requests"
                : `No ${filter.toLowerCase()} requests`}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {filter === "PENDING"
                ? "There are currently no seller applications waiting for review."
                : filter === "APPROVED"
                  ? "No seller applications have been approved yet."
                  : filter === "REJECTED"
                    ? "No seller applications have been rejected."
                    : "No seller applications have been submitted yet."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {filteredRequests.map((request) => {
              const statusStyles = getStatusStyles(request.status);
              const isProcessing = processingId === request.id;

              return (
                <article
                  key={request.id}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:border-emerald-100 hover:shadow-md"
                >
                  <div className="p-4 sm:p-6">
                    {/* Card Header */}
                    <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 sm:h-12 sm:w-12">
                        <Store size={21} className="text-emerald-700" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                          <h3 className="min-w-0 flex-1 break-words text-base font-bold text-slate-900 sm:text-lg">
                            {request.businessName}
                          </h3>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusStyles.badge}`}
                          >
                            {request.status === "PENDING" && (
                              <Clock size={12} className={statusStyles.icon} />
                            )}

                            {request.status === "APPROVED" && (
                              <CheckCircle
                                size={12}
                                className={statusStyles.icon}
                              />
                            )}

                            {request.status === "REJECTED" && (
                              <XCircle
                                size={12}
                                className={statusStyles.icon}
                              />
                            )}

                            {request.status}
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-slate-400">
                          Application #{request.id}
                        </p>

                        <p className="mt-2 break-words text-sm text-slate-600">
                          <span className="font-semibold text-slate-700">
                            Business type:
                          </span>{" "}
                          {request.businessType || "Not provided"}
                        </p>
                      </div>
                    </div>

                    {/* Business Description */}
                    {request.description && (
                      <div className="mt-5 rounded-xl border border-slate-100 bg-white p-4">
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                          Business Description
                        </p>

                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                          {request.description}
                        </p>
                      </div>
                    )}

                    {/* Applicant Information */}
                    <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                      <p className="mb-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Applicant Information
                      </p>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm">
                            <User size={16} className="text-emerald-600" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-xs text-slate-400">Full Name</p>

                            <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                              {request.user?.name || "Not provided"}
                            </p>
                          </div>
                        </div>

                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm">
                            <Mail size={16} className="text-emerald-600" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-xs text-slate-400">Email</p>

                            <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                              {request.user?.email || "Not provided"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Contact Details */}
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-100 p-3">
                        <Phone
                          size={16}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Phone
                          </p>

                          <p className="mt-1 break-words text-sm font-semibold text-slate-700">
                            {request.phone || "Not provided"}
                          </p>
                        </div>
                      </div>

                      <div className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-100 p-3">
                        <MapPin
                          size={16}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Address
                          </p>

                          <p className="mt-1 break-words text-sm font-semibold leading-5 text-slate-700">
                            {request.address || "Not provided"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Application Date */}
                    <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                      <Clock size={14} />

                      <span>Submitted: {formatDate(request.createdAt)}</span>
                    </div>

                    {/* Approval Actions */}
                    {request.status === "PENDING" && (
                      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
                        <button
                          type="button"
                          onClick={() =>
                            void handleDecision(request.id, "REJECTED")
                          }
                          disabled={isProcessing}
                          className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-100 bg-white px-3 py-3 text-sm font-bold text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing ? (
                            <RefreshCw size={16} className="animate-spin" />
                          ) : (
                            <X size={17} />
                          )}
                          Reject
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void handleDecision(request.id, "APPROVED")
                          }
                          disabled={isProcessing}
                          className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing ? (
                            <RefreshCw size={16} className="animate-spin" />
                          ) : (
                            <Check size={17} />
                          )}

                          {isProcessing ? "Processing..." : "Approve"}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
