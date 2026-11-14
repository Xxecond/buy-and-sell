"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CreditCard,
  Mail,
  Phone,
  Save,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  ToggleLeft,
  ToggleRight,
  Wrench,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import HeaderCard from "@/components/cards/AdminHeroCard";
import {
  getAdminSettings,
  saveAdminSettings,
  type AdminSettings,
} from "@/features/admin/services/admin";
import { queryKeys } from "@/lib/react-query/queryKeys";

const emptySettings: AdminSettings = {
  marketplaceName: "",
  supportEmail: "",
  supportPhone: "",
  sellerApprovalRequired: true,
  autoHoldPayouts: true,
  lowStockThreshold: 5,
  currency: "GHS",
  payoutSchedule: "Weekly",
  taxEnabled: true,
  maintenanceMode: false,
};

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.admin.settings,
    queryFn: getAdminSettings,
    staleTime: 1000 * 60 * 2,
  });

  const [form, setForm] = useState<AdminSettings>(emptySettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data) {
      setForm({ ...emptySettings, ...data });
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: saveAdminSettings,
    onSuccess: (updatedSettings) => {
      queryClient.setQueryData(queryKeys.admin.settings, updatedSettings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
  });

  const updateField = <K extends keyof AdminSettings>(
    key: K,
    value: AdminSettings[K],
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleSubmit = () => {
    mutation.mutate(form);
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

  if (isLoading) {
    return (
      <main className="min-h-full">
        <HeaderCard
          icon={Settings}
          title="Settings"
          description="Manage platform preferences and marketplace configuration."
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

  return (
    <main className="min-h-full">
      <HeaderCard
        icon={Settings}
        title="Settings"
        description="Manage marketplace preferences, seller controls, payment policies, and operational configuration."
        rightContent={
          <button
            type="button"
            onClick={handleSubmit}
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
          Settings updated successfully.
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
                  Marketplace
                </p>
                <h2 className="text-lg font-black text-slate-900">
                  Store information
                </h2>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm text-slate-600">
                <span className="mb-1.5 block font-medium text-slate-700">
                  Marketplace name
                </span>
                <input
                  value={form.marketplaceName}
                  onChange={(event) =>
                    updateField("marketplaceName", event.target.value)
                  }
                  className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                />
              </label>

              <label className="block text-sm text-slate-600">
                <span className="mb-1.5 block font-medium text-slate-700">
                  Currency
                </span>
                <select
                  value={form.currency}
                  onChange={(event) =>
                    updateField("currency", event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:bg-white"
                >
                  <option value="GHS">GHS</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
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
                    className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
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
                    className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                  />
                </div>
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                <CreditCard size={18} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  Payments
                </p>
                <h2 className="text-lg font-black text-slate-900">
                  Payout and billing rules
                </h2>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm text-slate-600">
                <span className="mb-1.5 block font-medium text-slate-700">
                  Payout schedule
                </span>
                <select
                  value={form.payoutSchedule}
                  onChange={(event) =>
                    updateField("payoutSchedule", event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:bg-white"
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Biweekly">Biweekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </label>

              <label className="block text-sm text-slate-600">
                <span className="mb-1.5 block font-medium text-slate-700">
                  Low stock threshold
                </span>
                <input
                  type="number"
                  min={1}
                  value={form.lowStockThreshold}
                  onChange={(event) =>
                    updateField(
                      "lowStockThreshold",
                      Number(event.target.value) || 1,
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:bg-white"
                />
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
                  Security
                </p>
                <h2 className="text-lg font-black text-slate-900">
                  Platform controls
                </h2>
              </div>
            </div>

            <div className="space-y-3">
              {toggleRow(
                "Seller approval required",
                form.sellerApprovalRequired,
                () =>
                  updateField(
                    "sellerApprovalRequired",
                    !form.sellerApprovalRequired,
                  ),
              )}
              {toggleRow("Auto-hold payouts", form.autoHoldPayouts, () =>
                updateField("autoHoldPayouts", !form.autoHoldPayouts),
              )}
              {toggleRow("Tax collection", form.taxEnabled, () =>
                updateField("taxEnabled", !form.taxEnabled),
              )}
              {toggleRow("Maintenance mode", form.maintenanceMode, () =>
                updateField("maintenanceMode", !form.maintenanceMode),
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <SlidersHorizontal size={18} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  Operations
                </p>
                <h2 className="text-lg font-black text-slate-900">
                  Advanced preferences
                </h2>
              </div>
            </div>

            <div className="space-y-4 text-sm text-slate-600">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium text-slate-700">
                    Order auto-verification
                  </span>
                  <Wrench className="h-4 w-4 text-slate-400" />
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium text-slate-700">
                    Seller onboarding review
                  </span>
                  <Wrench className="h-4 w-4 text-slate-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
