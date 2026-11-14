"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Mail,
  MapPin,
  Phone,
  Save,
  Settings,
  ShieldCheck,
  Store,
  ToggleLeft,
  ToggleRight,
  BellRing,
  Wallet,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import HeaderCard from "@/components/cards/AdminHeroCard";
import {
  getSellerSettings,
  saveSellerSettings,
  type SellerSettings,
} from "@/features/seller/services/seller";
import { queryKeys } from "@/lib/react-query/queryKeys";

const emptySellerSettings: SellerSettings = {
  storeName: "",
  storeDescription: "",
  supportPhone: "",
  supportEmail: "",
  businessAddress: "",
  payoutMethod: "Mobile Money",
  payoutAccount: "",
  autoAcceptOrders: true,
  autoReplyMessages: true,
  showStoreAddress: true,
  allowCashOnDelivery: true,
  lowStockAlert: 5,
  notificationEmail: true,
  notificationSms: false,
  status: "ACTIVE",
};

export default function SellerSettingsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: queryKeys.seller.settings,
    queryFn: getSellerSettings,
    staleTime: 1000 * 60 * 2,
  });

  const [form, setForm] = useState<SellerSettings>(emptySellerSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data) {
      setForm({ ...emptySellerSettings, ...data });
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: saveSellerSettings,
    onSuccess: (updatedSettings) => {
      queryClient.setQueryData(queryKeys.seller.settings, updatedSettings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
  });

  const updateField = <K extends keyof SellerSettings>(
    key: K,
    value: SellerSettings[K],
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const toggleRow = (label: string, enabled: boolean, onToggle: () => void) => (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div>
        <p className="font-semibold text-slate-900">{label}</p>
        <p className="text-xs text-slate-500">
          {enabled ? "Enabled" : "Disabled"}
        </p>
      </div>
      <button
        type="button"
        onClick={onToggle}
        className="text-slate-400 transition hover:text-slate-700"
      >
        {enabled ? (
          <ToggleRight className="h-8 w-8 text-emerald-600" />
        ) : (
          <ToggleLeft className="h-8 w-8 text-slate-400" />
        )}
      </button>
    </div>
  );

  const handleSave = () => {
    mutation.mutate(form);
  };

  if (isLoading) {
    return (
      <main className="min-h-full">
        <HeaderCard
          icon={Settings}
          title="Settings"
          description="Manage your store details, notifications, and payout preferences."
        />
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="min-h-full">
        <HeaderCard
          icon={Settings}
          title="Settings"
          description="Manage your store details, notifications, and payout preferences."
        />
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error instanceof Error
            ? error.message
            : "Unable to load your seller settings right now."}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-full">
      <HeaderCard
        icon={Settings}
        title="Settings"
        description="Manage your store, customer experience, payment setup, and sales preferences from one place."
        rightContent={
          <button
            type="button"
            onClick={handleSave}
            disabled={mutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={16} />
            {mutation.isPending ? "Saving..." : "Save changes"}
          </button>
        }
      />

      {saved ? (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <Check className="h-4 w-4" />
          Seller settings updated successfully.
        </div>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Store size={18} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  Store
                </p>
                <h2 className="text-lg font-black text-slate-900">
                  Business profile
                </h2>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm text-slate-600 md:col-span-2">
                <span className="mb-1.5 block font-medium text-slate-700">
                  Store name
                </span>
                <input
                  value={form.storeName}
                  onChange={(event) =>
                    updateField("storeName", event.target.value)
                  }
                  className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                />
              </label>

              <label className="block text-sm text-slate-600 md:col-span-2">
                <span className="mb-1.5 block font-medium text-slate-700">
                  Store description
                </span>
                <textarea
                  rows={4}
                  value={form.storeDescription}
                  onChange={(event) =>
                    updateField("storeDescription", event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:bg-white"
                />
              </label>

              <label className="block text-sm text-slate-600 md:col-span-2">
                <span className="mb-1.5 block font-medium text-slate-700">
                  Business address
                </span>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={form.businessAddress}
                    onChange={(event) =>
                      updateField("businessAddress", event.target.value)
                    }
                    className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                  />
                </div>
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                <Wallet size={18} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  Payments
                </p>
                <h2 className="text-lg font-black text-slate-900">
                  Payout settings
                </h2>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm text-slate-600">
                <span className="mb-1.5 block font-medium text-slate-700">
                  Payout method
                </span>
                <select
                  value={form.payoutMethod}
                  onChange={(event) =>
                    updateField("payoutMethod", event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:bg-white"
                >
                  <option value="Mobile Money">Mobile Money</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Wallet">Wallet</option>
                </select>
              </label>

              <label className="block text-sm text-slate-600">
                <span className="mb-1.5 block font-medium text-slate-700">
                  Payout account
                </span>
                <input
                  value={form.payoutAccount}
                  onChange={(event) =>
                    updateField("payoutAccount", event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:bg-white"
                />
              </label>

              <label className="block text-sm text-slate-600 md:col-span-2">
                <span className="mb-1.5 block font-medium text-slate-700">
                  Support email
                </span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={form.supportEmail}
                    onChange={(event) =>
                      updateField("supportEmail", event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                  />
                </div>
              </label>

              <label className="block text-sm text-slate-600 md:col-span-2">
                <span className="mb-1.5 block font-medium text-slate-700">
                  Support phone
                </span>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={form.supportPhone}
                    onChange={(event) =>
                      updateField("supportPhone", event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 outline-none transition focus:border-emerald-400 focus:bg-white"
                  />
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <ShieldCheck size={18} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  Operations
                </p>
                <h2 className="text-lg font-black text-slate-900">
                  Store controls
                </h2>
              </div>
            </div>

            <div className="space-y-3">
              {toggleRow("Auto-accept orders", form.autoAcceptOrders, () =>
                updateField("autoAcceptOrders", !form.autoAcceptOrders),
              )}
              {toggleRow("Auto-reply messages", form.autoReplyMessages, () =>
                updateField("autoReplyMessages", !form.autoReplyMessages),
              )}
              {toggleRow("Show store address", form.showStoreAddress, () =>
                updateField("showStoreAddress", !form.showStoreAddress),
              )}
              {toggleRow("Cash on delivery", form.allowCashOnDelivery, () =>
                updateField("allowCashOnDelivery", !form.allowCashOnDelivery),
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <BellRing size={18} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  Notifications
                </p>
                <h2 className="text-lg font-black text-slate-900">
                  Alerts & updates
                </h2>
              </div>
            </div>

            <div className="space-y-3">
              {toggleRow("Email notifications", form.notificationEmail, () =>
                updateField("notificationEmail", !form.notificationEmail),
              )}
              {toggleRow("SMS notifications", form.notificationSms, () =>
                updateField("notificationSms", !form.notificationSms),
              )}
            </div>

            <label className="mt-4 block text-sm text-slate-600">
              <span className="mb-1.5 block font-medium text-slate-700">
                Low stock alert level
              </span>
              <input
                type="number"
                min={1}
                value={form.lowStockAlert}
                onChange={(event) =>
                  updateField("lowStockAlert", Number(event.target.value) || 1)
                }
                className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
              />
            </label>
          </div>
        </div>
      </section>
    </main>
  );
}
