"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Clock,
  Mail,
  MapPin,
  Phone,
  Store,
  User,
  X,
  Users,
  CheckCircle,
  XCircle,
} from "lucide-react";

import {
  getSellerRequests,
  updateSellerRequest,
} from "@/features/seller/services/seller";

export default function AdminSellersPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const loadRequests = async () => {
    try {
      setLoading(true);

      const data = await getSellerRequests();

      setRequests(data);
    } catch (error) {
      console.error("Failed to load seller requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleDecision = async (
    id: number,
    status: "APPROVED" | "REJECTED",
  ) => {
    try {
      setProcessingId(id);

      await updateSellerRequest(id, status);

      await loadRequests();
    } catch (error) {
      console.error("Failed to update seller request:", error);
    } finally {
      setProcessingId(null);
    }
  };

  const pendingCount = requests.filter(
    (request) => request.status === "PENDING",
  ).length;

  const approvedCount = requests.filter(
    (request) => request.status === "APPROVED",
  ).length;

  const rejectedCount = requests.filter(
    (request) => request.status === "REJECTED",
  ).length;

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
          {/* Header skeleton */}
          <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 animate-pulse rounded-2xl bg-slate-100" />

              <div className="space-y-2">
                <div className="h-7 w-48 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-4 w-72 animate-pulse rounded-lg bg-slate-100" />
              </div>
            </div>
          </div>

          {/* Stats skeleton */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-24 animate-pulse rounded-2xl bg-white shadow-sm"
              />
            ))}
          </div>

          {/* Request skeletons */}
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-52 animate-pulse rounded-2xl bg-white shadow-sm"
              />
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        {/* Page Header */}
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-100/60 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100">
                <Store size={27} className="text-emerald-700" />
              </div>

              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Platform Management
                </p>

                <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Seller Requests
                </h1>

                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  Review applications from users who want to become sellers on
                  your marketplace.
                </p>
              </div>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
              <Users size={17} className="text-emerald-600" />
              <span>
                {requests.length}{" "}
                {requests.length === 1 ? "application" : "applications"}
              </span>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-yellow-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Pending Review
                </p>

                <p className="mt-1 text-2xl font-black text-slate-900">
                  {pendingCount}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-50">
                <Clock size={21} className="text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Approved</p>

                <p className="mt-1 text-2xl font-black text-slate-900">
                  {approvedCount}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
                <CheckCircle size={21} className="text-emerald-600" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Rejected</p>

                <p className="mt-1 text-2xl font-black text-slate-900">
                  {rejectedCount}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
                <XCircle size={21} className="text-red-500" />
              </div>
            </div>
          </div>
        </section>

        {/* Requests */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">Applications</h2>

            <p className="mt-1 text-sm text-slate-500">
              Review seller information and make an approval decision.
            </p>
          </div>

          {requests.length === 0 ? (
            <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm sm:py-20">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
                <Store size={35} className="text-emerald-600" />
              </div>

              <h2 className="mt-6 text-xl font-bold text-slate-900">
                No seller requests
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                There are currently no seller applications waiting to be
                reviewed.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => {
                const isProcessing = processingId === request.id;

                return (
                  <article
                    key={request.id}
                    className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
                  >
                    <div className="p-5 sm:p-6">
                      {/* Top Row */}
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                            <Store size={22} className="text-emerald-700" />
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate text-lg font-bold text-slate-900">
                              {request.storeName}
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                              Seller application #{request.id}
                            </p>
                          </div>
                        </div>

                        {/* Status */}
                        <span
                          className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                            request.status === "PENDING"
                              ? "bg-yellow-50 text-yellow-700"
                              : request.status === "APPROVED"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-600"
                          }`}
                        >
                          {request.status === "PENDING" && <Clock size={13} />}

                          {request.status === "APPROVED" && (
                            <CheckCircle size={13} />
                          )}

                          {request.status === "REJECTED" && (
                            <XCircle size={13} />
                          )}

                          {request.status}
                        </span>
                      </div>

                      {/* Applicant Information */}
                      <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl bg-slate-50 p-3.5">
                          <div className="mb-2 flex items-center gap-2 text-slate-400">
                            <User size={15} />
                            <span className="text-[11px] font-bold uppercase tracking-wide">
                              Applicant
                            </span>
                          </div>

                          <p className="truncate text-sm font-semibold text-slate-800">
                            {request.user?.name || "Not provided"}
                          </p>
                        </div>

                        <div className="rounded-xl bg-slate-50 p-3.5">
                          <div className="mb-2 flex items-center gap-2 text-slate-400">
                            <Mail size={15} />
                            <span className="text-[11px] font-bold uppercase tracking-wide">
                              Email
                            </span>
                          </div>

                          <p className="truncate text-sm font-semibold text-slate-800">
                            {request.user?.email || "Not provided"}
                          </p>
                        </div>

                        <div className="rounded-xl bg-slate-50 p-3.5">
                          <div className="mb-2 flex items-center gap-2 text-slate-400">
                            <Phone size={15} />
                            <span className="text-[11px] font-bold uppercase tracking-wide">
                              Phone
                            </span>
                          </div>

                          <p className="truncate text-sm font-semibold text-slate-800">
                            {request.phone || "Not provided"}
                          </p>
                        </div>

                        <div className="rounded-xl bg-slate-50 p-3.5">
                          <div className="mb-2 flex items-center gap-2 text-slate-400">
                            <MapPin size={15} />
                            <span className="text-[11px] font-bold uppercase tracking-wide">
                              Address
                            </span>
                          </div>

                          <p className="line-clamp-2 text-sm font-semibold text-slate-800">
                            {request.address || "Not provided"}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      {request.status === "PENDING" && (
                        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              handleDecision(request.id, "REJECTED")
                            }
                            disabled={isProcessing}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isProcessing ? (
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-red-500" />
                            ) : (
                              <X size={17} />
                            )}
                            Reject
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDecision(request.id, "APPROVED")
                            }
                            disabled={isProcessing}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isProcessing ? (
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-300 border-t-white" />
                            ) : (
                              <Check size={17} />
                            )}
                            Approve Seller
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
      </div>
    </main>
  );
}
