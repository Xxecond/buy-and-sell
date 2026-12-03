"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  Home,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";

import PageHeaderCard from "@/components/cards/HeroCard";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { queryKeys } from "@/lib/react-query/queryKeys";
import {
  deleteProfileAddress,
  getProfileAddresses,
  setDefaultProfileAddress,
  type ProfileAddress,
} from "@/features/profile/services/profile";
import { AddressForm } from "@/features/profile/components/AddressForm";

const getAddressIcon = (label: string) => {
  switch (label.toLowerCase()) {
    case "home":
      return Home;
    case "office":
    case "work":
      return BriefcaseBusiness;
    default:
      return MapPin;
  }
};

export default function AddressesPage() {
  const queryClient = useQueryClient();

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<ProfileAddress | null>(
    null,
  );
  const [isFormSaving, setIsFormSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [modalMessage, setModalMessage] = useState("");

  const {
    data: addresses = [],
    isLoading: addressesLoading,
    isError: addressesError,
    refetch: refetchAddresses,
  } = useQuery({
    queryKey: queryKeys.profile.addresses,
    queryFn: getProfileAddresses,
    staleTime: 1000 * 60 * 5,
  });

  const refreshAddresses = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.profile.addresses });

  const openCreateAddress = () => {
    setEditingAddress(null);
    setAddressModalOpen(true);
  };

  const openEditAddress = (address: ProfileAddress) => {
    setEditingAddress(address);
    setAddressModalOpen(true);
  };

  const closeAddressModal = () => {
    if (isFormSaving) return;
    setAddressModalOpen(false);
    setEditingAddress(null);
  };

  const handleMutationError = (error: Error) => {
    setConfirmDeleteId(null);
    setModalMessage(error.message || "Something went wrong. Please try again.");
  };

  const defaultAddressMutation = useMutation({
    mutationFn: setDefaultProfileAddress,
    onSuccess: async () => {
      await refreshAddresses();
      setModalMessage("Default address updated.");
    },
    onError: handleMutationError,
  });

  const deleteAddressMutation = useMutation({
    mutationFn: deleteProfileAddress,
    onSuccess: async () => {
      setConfirmDeleteId(null);
      await refreshAddresses();
      setModalMessage("Address deleted successfully.");
    },
    onError: handleMutationError,
  });

  const isActionPending =
    isFormSaving ||
    deleteAddressMutation.isPending ||
    defaultAddressMutation.isPending;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <PageHeaderCard
          eyebrow="My Account"
          title="My Addresses"
          description="Manage your saved delivery addresses."
          icon={<MapPin size={29} />}
          gradient="from-emerald-50 via-white to-teal-50"
          iconBackground="bg-white/80"
          iconColor="text-emerald-700"
          className="mb-8 p-6 sm:p-8 lg:p-10"
        />

        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <Button
            type="button"
            onClick={openCreateAddress}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Plus size={17} className="mr-2" />
            Add address
          </Button>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="p-5 sm:p-7">
            {addressesLoading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2].map((item) => (
                  <div
                    key={item}
                    className="h-44 animate-pulse rounded-2xl bg-slate-100"
                  />
                ))}
              </div>
            ) : addressesError ? (
              <div className="rounded-xl border border-rose-100 bg-rose-50 p-6 text-center">
                <AlertCircle size={25} className="mx-auto text-rose-500" />
                <p className="mt-3 text-sm font-semibold text-rose-700">
                  Unable to load your delivery addresses.
                </p>
                <button
                  type="button"
                  onClick={() => refetchAddresses()}
                  className="mt-3 text-sm font-bold text-rose-700 underline"
                >
                  Try again
                </button>
              </div>
            ) : addresses.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 px-5 py-14 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
                  <MapPin size={28} className="text-emerald-700" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  No delivery addresses yet
                </h3>
                <Button
                  type="button"
                  onClick={openCreateAddress}
                  className="mt-5 bg-emerald-600 hover:bg-emerald-700"
                >
                  <Plus size={16} className="mr-2" />
                  Add your first address
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {addresses.map((address) => {
                  const AddressIcon = getAddressIcon(address.label);
                  return (
                    <div
                      key={address.id}
                      className={`group rounded-2xl border p-5 transition duration-200 hover:shadow-sm ${
                        address.isDefault
                          ? "border-emerald-200 bg-emerald-50/30"
                          : "border-slate-200 bg-white hover:border-emerald-100"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <AddressIcon size={20} />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-bold text-slate-900">
                              {address.label}
                            </h3>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {address.recipientName}
                            </p>
                          </div>
                        </div>

                        {address.isDefault && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                            <Check size={12} />
                            Default
                          </span>
                        )}
                      </div>

                      <div className="mt-5 space-y-1.5 text-sm text-slate-600">
                        <p>{address.addressLine1}</p>
                        {address.addressLine2 && <p>{address.addressLine2}</p>}
                        <p>
                          {address.city}, {address.region}
                        </p>
                        {address.postalCode && <p>{address.postalCode}</p>}
                        <p>{address.country || "Ghana"}</p>
                        <p className="pt-1 font-semibold text-slate-800">
                          {address.phone}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <div className="flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => openEditAddress(address)}
                            disabled={isActionPending}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 transition hover:text-emerald-700 disabled:opacity-50"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(address.id)}
                            disabled={isActionPending}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 transition hover:text-rose-700 disabled:opacity-50"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>

                        {!address.isDefault && (
                          <button
                            type="button"
                            disabled={isActionPending}
                            onClick={() =>
                              defaultAddressMutation.mutate(address.id)
                            }
                            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 transition hover:text-emerald-800 disabled:opacity-50"
                          >
                            Set as default
                            <ChevronRight size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {addressModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeAddressModal();
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="address-modal-title"
              className="my-auto w-full max-w-xl rounded-2xl border border-slate-100 bg-white p-5 shadow-2xl sm:p-7"
            >
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                    Delivery Details
                  </p>
                  <h2
                    id="address-modal-title"
                    className="mt-1 text-xl font-black text-slate-900"
                  >
                    {editingAddress
                      ? "Edit delivery address"
                      : "Add delivery address"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Enter the information for this delivery location.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeAddressModal}
                  disabled={isFormSaving}
                  aria-label="Close modal"
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                >
                  <X size={20} />
                </button>
              </div>

              <AddressForm
                editingAddress={editingAddress}
                isFirstAddress={addresses.length === 0}
                onCancel={closeAddressModal}
                onPendingChange={setIsFormSaving}
                onSuccess={(message) => {
                  setAddressModalOpen(false);
                  setEditingAddress(null);
                  setModalMessage(message);
                }}
                onError={(message) => {
                  setAddressModalOpen(false);
                  setEditingAddress(null);
                  setModalMessage(message);
                }}
              />
            </div>
          </div>
        )}

        {confirmDeleteId !== null && (
          <Modal
            message="Are you sure you want to delete this address?"
            onConfirm={() => deleteAddressMutation.mutate(confirmDeleteId)}
            singleButton={false}
            open={confirmDeleteId !== null}
            onCancel={() => setConfirmDeleteId(null)}
          />
        )}

        {modalMessage && (
          <Modal
            message={modalMessage}
            singleButton={true}
            open={!!modalMessage}
            onConfirm={() => setModalMessage("")}
          />
        )}
      </div>
    </main>
  );
}
