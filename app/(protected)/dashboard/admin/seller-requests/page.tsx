"use client";

import { useMemo, useState } from "react";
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
  RefreshCw,
  UserPlus,
} from "lucide-react";

import HeaderCard from "@/components/cards/AdminHeroCard";
import Modal, { type ModalType } from "@/components/ui/Modal";

import { useSellerRequests } from "@/features/seller/hooks/useSellerRequests";
import {
  updateSellerRequest,
  type SellerRequestStatus,
} from "@/features/seller/services/seller";

type Filter = "ALL" | SellerRequestStatus;

export default function AdminSellersPage() {
  const {
    data: requests = [],
    isLoading,
    error,
    refetch: refresh,
    isFetching: refreshing,
  } = useSellerRequests();

  const [processingId, setProcessingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<Filter>("PENDING");
  const [modal, setModal] = useState<ModalType | null>(null);
  const [dismissedError, setDismissedError] = useState(false);

  const stats = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter((item) => item.status === "PENDING").length,
      approved: requests.filter((item) => item.status === "APPROVED").length,
      rejected: requests.filter((item) => item.status === "REJECTED").length,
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
    { key: "ALL", label: "All", count: stats.total },
  ];

  const statCards = [
    {
      label: "Total",
      value: stats.total,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Approved",
      value: stats.approved,
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  const handleRefresh = () => {
    setDismissedError(false);
    void refresh();
  };

  const statusStyles = {
    PENDING: "border-amber-200 bg-amber-50 text-amber-700",
    APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
    REJECTED: "border-red-200 bg-red-50 text-red-700",
  };

  function formatDate(date: string) {
    if (Number.isNaN(Date.parse(date))) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-GH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function handleDecision(id: number, status: "APPROVED" | "REJECTED") {
    const action = status === "APPROVED" ? "approve" : "reject";

    setModal({
      message: `Are you sure you want to ${action} this seller application?`,
      singleButton: false,
      open: true,
      onCancel: () => setModal(null),
      onConfirm: async () => {
        setModal(null);
        setProcessingId(id);

        try {
          await updateSellerRequest(id, status);

          await refresh();

          setModal({
            message: `Seller application ${status.toLowerCase()} successfully.`,
            singleButton: true,
            open: true,
            onConfirm: () => setModal(null),
          });
        } catch {
          setModal({
            message: "Unable to update this application. Please try again.",
            open: true,
            singleButton: true,
            onConfirm: () => setModal(null),
          });
        } finally {
          setProcessingId(null);
        }
      },
    });
  }

  if (isLoading) {
    return (
      <main className="space-y-5">
        {error && !dismissedError && (
          <Modal
            message="Unable to load orders. Please try again."
            singleButton={true}
            open={true}
            onConfirm={() => setDismissedError(true)}
          />
        )}

        <div className="h-32 animate-pulse rounded-2xl bg-slate-200" />

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl bg-slate-200"
            />
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-52 animate-pulse rounded-xl bg-slate-200"
            />
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-5">
      {modal && (
        <Modal
          message={modal.message}
          singleButton={modal.singleButton}
          onConfirm={modal.onConfirm}
          open={modal.open}
          onCancel={modal.onCancel}
        />
      )}

      <HeaderCard
        icon={Store}
        title="Seller Requests"
        description="Review and manage seller applications."
        rightContent={
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15 disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Unable to load seller applications.
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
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

            <div>
              <p className="text-xl font-bold text-slate-900">{value}</p>
              <p className="text-xs font-medium text-slate-500 md:text-sm">
                {label}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                filter === item.key
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {item.label} ({item.count})
            </button>
          ))}
        </div>
      </section>

      {/* Applications */}
      <section className="space-y-3">
        {filteredRequests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
            <Store className="mx-auto text-slate-300" size={30} />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              No applications found
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <article
              key={request.id}
              className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
                      <UserPlus size={18} className="text-emerald-700" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-slate-900">
                        {request.businessName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {request.businessType}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <User size={15} className="shrink-0 text-slate-400" />
                      <span className="truncate">
                        {request.user?.name ?? "Unknown applicant"}
                      </span>
                    </div>

                    <div className="flex min-w-0 items-center gap-2">
                      <Mail size={15} className="shrink-0 text-slate-400" />
                      <span className="truncate">
                        {request.user?.email ?? "No email provided"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Phone size={15} className="shrink-0 text-slate-400" />
                      <span>{request.phone}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin size={15} className="shrink-0 text-slate-400" />
                      <span className="truncate">{request.address}</span>
                    </div>

                    <div className="flex items-center gap-2 sm:col-span-2">
                      <Clock size={15} className="shrink-0 text-slate-400" />
                      <span>Submitted {formatDate(request.createdAt)}</span>
                    </div>
                  </div>

                  {request.description && (
                    <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm leading-5 text-slate-600">
                      {request.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <span
                    className={`rounded-full border px-3 py-1 text-[11px] font-bold ${statusStyles[request.status]}`}
                  >
                    {request.status}
                  </span>

                  {request.status === "PENDING" && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={processingId === request.id}
                        onClick={() => handleDecision(request.id, "APPROVED")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {processingId === request.id ? (
                          <RefreshCw size={14} className="animate-spin" />
                        ) : (
                          <Check size={14} />
                        )}
                        Approve
                      </button>

                      <button
                        type="button"
                        disabled={processingId === request.id}
                        onClick={() => handleDecision(request.id, "REJECTED")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <X size={14} />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
