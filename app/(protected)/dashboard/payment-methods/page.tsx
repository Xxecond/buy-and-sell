"use client";
import { useState } from "react";
import Link from "next/link";
import PageHeaderCard from "@/components/cards/HeroCard";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Wallet,
  Smartphone,
  Plus,
  Trash2,
  Star,
  ShieldCheck,
  X,
  Loader2,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import {
  getPaymentMethods,
  addPaymentMethod,
  setDefaultPaymentMethod,
  removePaymentMethod,
  PaymentMethod,
  PaymentNetwork,
} from "@/features/payment/services/paymentMethods";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const networks: { label: string; value: PaymentNetwork }[] = [
  { label: "MTN Mobile Money", value: "MTN" },
  { label: "Telecel Cash", value: "TELECEL" },
  { label: "AT Money", value: "AT" },
];
const paymentMethodsKey = ["payment-methods"];
export default function PaymentMethodsPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [network, setNetwork] = useState<PaymentNetwork>("MTN");
  const [phone, setPhone] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const {
    data: methods = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: paymentMethodsKey,
    queryFn: getPaymentMethods,
    staleTime: 5 * 60 * 1000,
  });
  const refreshMethods = () =>
    queryClient.invalidateQueries({ queryKey: paymentMethodsKey });
  const addMutation = useMutation({
    mutationFn: addPaymentMethod,
    onSuccess: async () => {
      await refreshMethods();
      setPhone("");
      setNetwork("MTN");
      setFormError("");
      setShowModal(false);
      setModalMessage("Payment method added successfully.");
    },
    onError: (error: Error) => {
      setFormError(error.message);
    },
  });
  const defaultMutation = useMutation({
    mutationFn: setDefaultPaymentMethod,
    onSuccess: async () => {
      await refreshMethods();
      setModalMessage("Default payment method updated.");
    },
    onError: (error: Error) => setModalMessage(error.message),
  });
  const removeMutation = useMutation({
    mutationFn: removePaymentMethod,
    onSuccess: async () => {
      await refreshMethods();
      setConfirmRemove(null);
      setModalMessage("Payment method removed.");
    },
    onError: (error: Error) => {
      setConfirmRemove(null);
      setModalMessage(error.message);
    },
  });
  const handleAddMethod = () => {
    setFormError("");
    const cleanedPhone = phone.replace(/\s/g, "");
    if (!cleanedPhone) {
      setFormError("Enter your mobile money number.");
      return;
    }
    if (!/^(?:0\d{9}|\+?233\d{9})$/.test(cleanedPhone)) {
      setFormError("Enter a valid Ghanaian phone number.");
      return;
    }
    addMutation.mutate({
      network,
      phone: cleanedPhone,
      isDefault: methods.length === 0,
    });
  };
  const getNetworkLabel = (value: PaymentNetwork) =>
    networks.find((item) => item.value === value)?.label || value;
  const isUpdating = defaultMutation.isPending || removeMutation.isPending;
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-emerald-600"
        >
          <ArrowLeft size={16} />
          Dashboard
        </Link>
        <PageHeaderCard
          eyebrow="My Account"
          title="Payment Methods"
          description="Manage your Mobile Money accounts."
          icon={<Wallet size={29} />}
          gradient="from-emerald-50 via-white to-teal-50"
          iconBackground="bg-white/80"
          iconColor="text-emerald-700"
          className="mb-8 p-6 sm:p-8 lg:p-10"
        />
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <button
            onClick={() => {
              setFormError("");
              setShowModal(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <Plus size={17} />
            Add Method
          </button>
        </div>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Saved Methods</h2>
            <span className="text-sm text-slate-500">{methods.length}</span>
          </div>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 size={24} className="animate-spin text-emerald-600" />
            </div>
          ) : isError ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm text-slate-500">
                Couldn't load payment methods.
              </p>
              <button
                onClick={() => refetch()}
                className="mt-3 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
              >
                Try again
              </button>
            </div>
          ) : methods.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <Smartphone size={32} className="mx-auto text-slate-300" />
              <p className="mt-3 font-medium text-slate-700">
                No payment methods
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Plus size={16} />
                Add Method
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {methods.map((method: PaymentMethod) => (
                <div
                  key={method.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Smartphone size={20} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {getNetworkLabel(method.network)}
                        </p>
                        {method.isDefault && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                            <Star size={10} fill="currentColor" />
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-500">{method.phone}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 sm:justify-end">
                    {!method.isDefault && (
                      <button
                        onClick={() => defaultMutation.mutate(method.id)}
                        disabled={isUpdating}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      onClick={() => setConfirmRemove(method.id)}
                      disabled={isUpdating}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={13} />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <ShieldCheck size={20} className="shrink-0 text-emerald-600" />
          <p className="text-xs leading-5 text-slate-500">
            Mobile Money payments require confirmation on your network.
          </p>
        </div>
      </div>
      {/* Add Payment Method */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !addMutation.isPending) {
              setShowModal(false);
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="font-semibold text-slate-900">
                Add Payment Method
              </h2>
              <button
                onClick={() => setShowModal(false)}
                disabled={addMutation.isPending}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <label
                  htmlFor="network"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Network
                </label>
                <Select
                  value={network}
                  onValueChange={(value) => setNetwork(value as PaymentNetwork)}
                  disabled={addMutation.isPending}
                >
                  <SelectTrigger
                    id="network"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    <SelectValue placeholder="Select network" />
                  </SelectTrigger>

                  <SelectContent>
                    {networks.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label
                  htmlFor="phone"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Phone Number
                </label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setFormError("");
                  }}
                  disabled={addMutation.isPending}
                  placeholder="024 123 4567"
                />
                {formError && (
                  <p className="mt-1.5 text-xs text-red-600">{formError}</p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
              <button
                onClick={() => setShowModal(false)}
                disabled={addMutation.isPending}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddMethod}
                disabled={addMutation.isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {addMutation.isPending && (
                  <Loader2 size={15} className="animate-spin" />
                )}
                {addMutation.isPending ? "Adding..." : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Remove Confirmation */}
      {confirmRemove && (
        <Modal
          message="Remove this payment method?"
          singleButton={false}
          open={!!confirmRemove}
          onConfirm={() => removeMutation.mutate(confirmRemove)}
          onCancel={() => setConfirmRemove(null)}
        />
      )}
      {/* Feedback Modal */}
      {modalMessage && (
        <Modal
          message={modalMessage}
          singleButton={true}
          open={!!modalMessage}
          onConfirm={() => setModalMessage("")}
        />
      )}
    </main>
  );
}
