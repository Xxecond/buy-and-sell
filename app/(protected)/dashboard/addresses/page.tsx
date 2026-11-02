"use client";

import { useState, type FormEvent } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  MapPin,
  Home,
  BriefcaseBusiness,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Loader2,
  ChevronRight,
  AlertCircle,
  Settings,
  ArrowLeft,
} from "lucide-react";

import PageHeaderCard from "@/components/cards/HeroCard";

import { queryKeys } from "@/lib/react-query/queryKeys";

import {
  getProfileAddresses,
  createProfileAddress,
  updateProfileAddress,
  setDefaultProfileAddress,
  deleteProfileAddress,
  type ProfileAddress,
} from "@/features/profile/services/profile";

import type {
  AddressPayload,
  AddressUpdatePayload,
} from "@/features/auth/types";

import Link from "next/link";

// ============================================================
// TYPES
// ============================================================

type AddressFormState = {
  label: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
};

const initialAddressForm: AddressFormState = {
  label: "Home",
  recipientName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "Ghana",
};

// ============================================================
// HELPERS
// ============================================================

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

// ============================================================
// COMPONENTS
// ============================================================

function FormInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </span>

      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
      />
    </label>
  );
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function AddressesPage() {
  const queryClient = useQueryClient();

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [addressForm, setAddressForm] =
    useState<AddressFormState>(initialAddressForm);
  const [errorMessage, setErrorMessage] = useState("");

  // ----------------------------------------------------------
  // QUERY
  // ----------------------------------------------------------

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

  // ----------------------------------------------------------
  // HELPERS
  // ----------------------------------------------------------

  const refreshAddresses = async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.profile.addresses,
    });
  };

  function closeAddressModal() {
    setAddressModalOpen(false);
    setEditingAddressId(null);
    setAddressForm(initialAddressForm);
    setErrorMessage("");
  }

  const openCreateAddress = () => {
    setEditingAddressId(null);
    setAddressForm(initialAddressForm);
    setErrorMessage("");
    setAddressModalOpen(true);
  };

  const openEditAddress = (address: ProfileAddress) => {
    setEditingAddressId(address.id);

    setAddressForm({
      label: address.label || "Home",
      recipientName: address.recipientName || "",
      phone: address.phone || "",
      addressLine1: address.addressLine1 || "",
      addressLine2: address.addressLine2 || "",
      city: address.city || "",
      region: address.region || "",
      postalCode: address.postalCode || "",
      country: address.country || "Ghana",
    });

    setErrorMessage("");
    setAddressModalOpen(true);
  };

  const updateFormField = (field: keyof AddressFormState, value: string) => {
    setAddressForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ----------------------------------------------------------
  // CREATE ADDRESS
  // ----------------------------------------------------------

  const createAddressMutation = useMutation({
    mutationFn: createProfileAddress,

    onSuccess: async () => {
      closeAddressModal();
      await refreshAddresses();
    },

    onError: (error: Error) => {
      setErrorMessage(error.message || "Unable to save this address.");
    },
  });

  // ----------------------------------------------------------
  // UPDATE ADDRESS
  // ----------------------------------------------------------

  const updateAddressMutation = useMutation({
    mutationFn: updateProfileAddress,

    onSuccess: async () => {
      closeAddressModal();
      await refreshAddresses();
    },

    onError: (error: Error) => {
      setErrorMessage(error.message || "Unable to update this address.");
    },
  });

  // ----------------------------------------------------------
  // SET DEFAULT ADDRESS
  // ----------------------------------------------------------

  const defaultAddressMutation = useMutation({
    mutationFn: setDefaultProfileAddress,

    onSuccess: refreshAddresses,

    onError: (error: Error) => {
      setErrorMessage(error.message || "Unable to update the default address.");
    },
  });

  // ----------------------------------------------------------
  // DELETE ADDRESS
  // ----------------------------------------------------------

  const deleteAddressMutation = useMutation({
    mutationFn: deleteProfileAddress,

    onSuccess: refreshAddresses,

    onError: (error: Error) => {
      setErrorMessage(error.message || "Unable to delete this address.");
    },
  });

  // ----------------------------------------------------------
  // FORM SUBMISSION
  // ----------------------------------------------------------

  const handleAddressSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    const payload: AddressPayload = {
      label: addressForm.label.trim() || "Home",
      recipientName: addressForm.recipientName.trim(),
      phone: addressForm.phone.trim(),
      addressLine1: addressForm.addressLine1.trim(),
      addressLine2: addressForm.addressLine2.trim() || null,
      city: addressForm.city.trim(),
      region: addressForm.region.trim(),
      postalCode: addressForm.postalCode.trim() || null,
      country: addressForm.country.trim() || "Ghana",
    };

    if (editingAddressId !== null) {
      const updatePayload: AddressUpdatePayload = payload;

      updateAddressMutation.mutate({
        addressId: editingAddressId,
        payload: updatePayload,
      });

      return;
    }

    createAddressMutation.mutate({
      ...payload,
      isDefault: addresses.length === 0,
    });
  };

  const handleDeleteAddress = (addressId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?",
    );

    if (!confirmed) return;

    setErrorMessage("");
    deleteAddressMutation.mutate(addressId);
  };

  const isAddressSaving =
    createAddressMutation.isPending || updateAddressMutation.isPending;

  const isAddressActionPending =
    isAddressSaving ||
    deleteAddressMutation.isPending ||
    defaultAddressMutation.isPending;

  // ----------------------------------------------------------
  // PAGE
  // ----------------------------------------------------------

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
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
          icon={<Settings size={29} />}
          gradient="from-emerald-50 via-white to-teal-50"
          iconBackground="bg-white/80"
          iconColor="text-emerald-700"
          className="mb-8 p-6 sm:p-8 lg:p-10"
        />

        {/* ERROR MESSAGE */}

        {errorMessage && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />

            <p className="flex-1">{errorMessage}</p>

            <button
              type="button"
              onClick={() => setErrorMessage("")}
              aria-label="Dismiss error"
              className="shrink-0 transition hover:text-rose-900"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* ADDRESS SECTION */}

        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Shipping Preferences
              </p>

              <h2 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">
                Delivery Addresses
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your saved locations for receiving orders.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateAddress}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <Plus size={17} />
              Add address
            </button>
          </div>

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

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Add a delivery address to make your checkout experience faster
                  and easier.
                </p>

                <button
                  type="button"
                  onClick={openCreateAddress}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                >
                  <Plus size={16} />
                  Add your first address
                </button>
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
                            disabled={isAddressActionPending}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 transition hover:text-emerald-700 disabled:opacity-50"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(address.id)}
                            disabled={isAddressActionPending}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 transition hover:text-rose-700 disabled:opacity-50"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>

                        {!address.isDefault && (
                          <button
                            type="button"
                            disabled={isAddressActionPending}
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

        {/* ADDRESS MODAL */}

        {addressModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !isAddressSaving) {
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
                    {editingAddressId !== null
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
                  disabled={isAddressSaving}
                  aria-label="Close modal"
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddressSubmit} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Address label
                  </label>

                  <select
                    value={addressForm.label}
                    onChange={(event) =>
                      updateFormField("label", event.target.value)
                    }
                    className="block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                  >
                    <option value="Home">Home</option>
                    <option value="Office">Office</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormInput
                    label="Recipient name"
                    value={addressForm.recipientName}
                    onChange={(value) =>
                      updateFormField("recipientName", value)
                    }
                    placeholder="Full name"
                    required
                  />

                  <FormInput
                    label="Phone number"
                    value={addressForm.phone}
                    onChange={(value) => updateFormField("phone", value)}
                    placeholder="024 000 0000"
                    type="tel"
                    required
                  />
                </div>

                <FormInput
                  label="Address line 1"
                  value={addressForm.addressLine1}
                  onChange={(value) => updateFormField("addressLine1", value)}
                  placeholder="House number, street name or landmark"
                  required
                />

                <FormInput
                  label="Address line 2 (optional)"
                  value={addressForm.addressLine2}
                  onChange={(value) => updateFormField("addressLine2", value)}
                  placeholder="Apartment, floor, additional directions"
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormInput
                    label="City"
                    value={addressForm.city}
                    onChange={(value) => updateFormField("city", value)}
                    placeholder="e.g. Accra"
                    required
                  />

                  <FormInput
                    label="Region"
                    value={addressForm.region}
                    onChange={(value) => updateFormField("region", value)}
                    placeholder="e.g. Greater Accra"
                    required
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormInput
                    label="Postal code (optional)"
                    value={addressForm.postalCode}
                    onChange={(value) => updateFormField("postalCode", value)}
                    placeholder="Postal code"
                  />

                  <FormInput
                    label="Country"
                    value={addressForm.country}
                    onChange={(value) => updateFormField("country", value)}
                    placeholder="Country"
                    required
                  />
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeAddressModal}
                    disabled={isAddressSaving}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isAddressSaving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isAddressSaving && (
                      <Loader2 size={16} className="animate-spin" />
                    )}

                    {editingAddressId !== null
                      ? "Save changes"
                      : "Save address"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
