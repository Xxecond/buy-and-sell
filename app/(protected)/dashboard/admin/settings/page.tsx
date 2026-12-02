"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  Mail,
  Phone,
  Save,
  Settings,
  ShieldCheck,
  Store,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import HeaderCard from "@/components/cards/AdminHeroCard";
import Modal from "@/components/ui/Modal";

import {
  getAdminSettings,
  saveAdminSettings,
  type AdminSettings,
} from "@/features/admin/services/admin";

import { queryKeys } from "@/lib/react-query/queryKeys";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

  const [form, setForm] = useState<AdminSettings>(emptySettings);
  const [modal, setModal] = useState<{
    message: string;
    singleButton: boolean;
    onConfirm?: () => void;
    onCancel?: () => void;
  } | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.admin.settings,
    queryFn: getAdminSettings,
    staleTime: 1000 * 60 * 2,
  });

  useEffect(() => {
    if (data) {
      setForm({ ...emptySettings, ...data });
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: saveAdminSettings,

    onSuccess: (updatedSettings) => {
      queryClient.setQueryData(queryKeys.admin.settings, updatedSettings);

      setForm(updatedSettings);

      setModal({
        message: "Settings saved successfully.",
        singleButton: true,
        onConfirm: () => setModal(null),
      });
    },

    onError: (error: Error) => {
      setModal({
        message: error.message || "Failed to save settings.",
        singleButton: true,
        onConfirm: () => setModal(null),
      });
    },
  });

  const updateField = <K extends keyof AdminSettings>(
    key: K,
    value: AdminSettings[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = () => {
    setModal({
      message: "Are you sure you want to save these changes?",
      singleButton: false,

      onConfirm: () => {
        setModal(null);
        mutation.mutate(form);
      },

      onCancel: () => setModal(null),
    });
  };

  const toggleRow = (label: string, enabled: boolean, onToggle: () => void) => (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        <p className="text-xs text-slate-400">
          {enabled ? "Enabled" : "Disabled"}
        </p>
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-label={`Toggle ${label}`}
        aria-pressed={enabled}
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
      <main>
        <HeaderCard
          icon={Settings}
          title="Settings"
          description="Manage marketplace configuration."
        />

        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main>
        <HeaderCard
          icon={Settings}
          title="Settings"
          description="Manage marketplace configuration."
        />

        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
          <p>Failed to load settings.</p>

          <button
            onClick={() => refetch()}
            className="mt-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-full">
      <HeaderCard
        icon={Settings}
        title="Settings"
        description="Manage marketplace configuration."
        rightContent={
          <button
            type="button"
            onClick={handleSave}
            disabled={mutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={16} />

            {mutation.isPending ? "Saving..." : "Save changes"}
          </button>
        }
      />

      <section className="grid gap-6 xl:grid-cols-2">
        {/* Marketplace */}

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <Store className="text-emerald-600" size={20} />

              <h2 className="font-bold text-slate-900">
                Marketplace information
              </h2>
            </div>

            <div className="space-y-4">
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-600">
                  Marketplace name
                </span>

                <Input
                  value={form.marketplaceName}
                  onChange={(e) =>
                    updateField("marketplaceName", e.target.value)
                  }
                />
              </label>

              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-600">
                  Currency
                </span>

                <Select
                  value={form.currency}
                  onValueChange={(value) => updateField("currency", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="GHS">GHS</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                  </SelectContent>
                </Select>
              </label>

              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-600">
                  Support email
                </span>

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <Input
                    type="email"
                    value={form.supportEmail}
                    onChange={(e) =>
                      updateField("supportEmail", e.target.value)
                    }
                    className=" pl-9"
                  />
                </div>
              </label>

              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-600">
                  Support phone
                </span>

                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <Input
                    type="tel"
                    value={form.supportPhone}
                    onChange={(e) =>
                      updateField("supportPhone", e.target.value)
                    }
                    className="pl-9"
                  />
                </div>
              </label>
            </div>
          </div>

          {/* Payments */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <CreditCard className="text-violet-600" size={20} />

              <h2 className="font-bold text-slate-900">Payment settings</h2>
            </div>

            <div className="space-y-4">
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-600">
                  Payout schedule
                </span>
                <Select
                  value={form.payoutSchedule}
                  onValueChange={(value) =>
                    updateField("payoutSchedule", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select payout schedule" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="Daily">Daily</SelectItem>
                    <SelectItem value="Weekly">Weekly</SelectItem>
                    <SelectItem value="Biweekly">Biweekly</SelectItem>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>{" "}
              </label>

              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-600">
                  Low stock threshold
                </span>

                <Input
                  type="number"
                  min={1}
                  value={form.lowStockThreshold}
                  onChange={(e) =>
                    updateField(
                      "lowStockThreshold",
                      Math.max(1, Number(e.target.value)),
                    )
                  }
                />
              </label>
            </div>
          </div>
        </div>

        {/* Platform controls */}

        <div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <ShieldCheck className="text-emerald-600" size={20} />

              <h2 className="font-bold text-slate-900">Platform controls</h2>
            </div>

            <div className="space-y-3">
              {toggleRow("Seller approval", form.sellerApprovalRequired, () =>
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
        </div>
      </section>

      {/* Modal */}

      {modal && (
        <Modal
          message={modal.message}
          singleButton={modal.singleButton}
          open={true}
          onConfirm={modal.onConfirm}
          onCancel={modal.onCancel}
        />
      )}
    </main>
  );
}
