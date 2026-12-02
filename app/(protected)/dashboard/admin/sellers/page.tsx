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
  const [dismissedError, setDismissedError] = useState(false);
  const [filter, setFilter] = useState<Filter>("PENDING");
  const [modal, setModal] = useState<ModalType | null>(null);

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
    PENDING: "bg-amber-100 text-amber-700",
    APPROVED: "bg-emerald-100 text-emerald-700",
    REJECTED: "bg-red-100 text-red-700",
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

          setModal({
            message: `Seller application ${status.toLowerCase()} successfully.`,
            open: true,
            singleButton: true,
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
            open={true}
            singleButton={true}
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
          open={modal.open}
          onConfirm={modal.onConfirm}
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
            className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <div
                className={`flex items-center justify-center rounded-lg p-2 ${bg} ${color}`}
              >
                <Icon size={24} />
              </div>

              <div className="flex flex-col items-start gap-0">
                <p className="text-xl font-bold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500 md:text-sm">{label}</p>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Filters */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === item.key
                  ? "bg-emerald-600 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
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
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <Store className="mx-auto text-gray-400" size={30} />
            <p className="mt-3 text-sm font-semibold text-gray-800">
              No applications found
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <article
              key={request.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
                      <UserPlus size={18} className="text-emerald-700" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-gray-900">
                        {request.businessName}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {request.businessType}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 text-sm text-gray-600 sm:grid-cols-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <User size={17} className="shrink-0 text-gray-400" />
                      <span className="truncate">
                        {request.user?.name ?? "Unknown applicant"}
                      </span>
                    </div>

                    <div className="flex min-w-0 items-center gap-2">
                      <Mail size={17} className="shrink-0 text-gray-400" />
                      <span className="truncate">
                        {request.user?.email ?? "No email provided"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Phone size={17} className="shrink-0 text-gray-400" />
                      <span>{request.phone}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin size={17} className="shrink-0 text-gray-400" />
                      <span className="truncate">{request.address}</span>
                    </div>

                    <div className="flex items-center gap-2 sm:col-span-2">
                      <Clock size={17} className="shrink-0 text-gray-400" />
                      <span>Submitted {formatDate(request.createdAt)}</span>
                    </div>
                  </div>

                  {request.description && (
                    <div className="mt-5 border-t border-gray-100 pt-4">
                      <h4 className="mb-2 text-sm font-semibold text-gray-800">
                        Business description
                      </h4>

                      <p className="text-sm leading-6 text-gray-600">
                        {request.description}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[request.status]}`}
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
