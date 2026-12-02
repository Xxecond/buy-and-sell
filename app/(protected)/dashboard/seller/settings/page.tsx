"use client";
import { useEffect, useState } from "react";
import type { ElementType } from "react";
import { Input } from "@/components/ui/input";
import {
  BellRing,
  Mail,
  MapPin,
  Phone,
  Save,
  Settings,
  ShieldCheck,
  Store,
  ToggleLeft,
  ToggleRight,
  Wallet,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import SellerHeroCard from "@/components/cards/sellerHeroCard";
import Modal from "@/components/ui/Modal";
import {
  getSellerSettings,
  saveSellerSettings,
  type SellerSettings,
} from "@/features/seller/services/seller";
import { queryKeys } from "@/lib/react-query/queryKeys";
import {
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Select,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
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

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";
export default function SellerSettingsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.seller.settings,
    queryFn: getSellerSettings,
    staleTime: 1000 * 60 * 2,
  });
  const [form, setForm] = useState<SellerSettings>(emptySellerSettings);
  const [modalMessage, setModalMessage] = useState("");
  useEffect(() => {
    if (data) {
      setForm({ ...emptySellerSettings, ...data });
    }
  }, [data]);
  const mutation = useMutation({
    mutationFn: saveSellerSettings,
    onSuccess: (updatedSettings) => {
      queryClient.setQueryData(queryKeys.seller.settings, updatedSettings);
      setForm({ ...emptySellerSettings, ...updatedSettings });
      setModalMessage("Settings saved successfully.");
    },
    onError: () => {
      setModalMessage("Unable to save settings. Please try again.");
    },
  });
  const updateField = <K extends keyof SellerSettings>(
    key: K,
    value: SellerSettings[K],
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };
  const handleSave = () => {
    mutation.mutate(form);
  };
  if (isLoading) {
    return (
      <main className="min-h-full space-y-5">
        <SellerHeroCard
          icon={Settings}
          title="Settings"
          description="Manage your store preferences."
        />
        <div className="grid gap-4 xl:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      </main>
    );
  }
  if (isError) {
    return (
      <main className="min-h-full space-y-5">
        <SellerHeroCard
          icon={Settings}
          eyebrow="Settings"
          title="Store Settings"
          description="Manage your store preferences."
        />
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-600">Unable to load settings.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-full space-y-6">
      <SellerHeroCard
        eyebrow="Settings"
        title="Store Settings"
        description="Manage customer purchases and track fulfilment."
        icon={Settings}
        rightContent={
          <button
            type="button"
            onClick={handleSave}
            disabled={mutation.isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={16} />
            {mutation.isPending ? "Saving..." : "Save changes"}
          </button>
        }
      />
      <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          {/* Business Profile */}
          <SettingsSection
            title="Business Profile"
            icon={Store}
            iconStyle="bg-emerald-50 text-emerald-700"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Store name" className="md:col-span-2">
                <Input
                  value={form.storeName}
                  onChange={(e) => updateField("storeName", e.target.value)}
                />
              </Field>
              <Field label="Store description" className="md:col-span-2">
                <Textarea
                  rows={4}
                  value={form.storeDescription}
                  onChange={(e) =>
                    updateField("storeDescription", e.target.value)
                  }
                />
              </Field>
              <Field label="Business address" className="md:col-span-2">
                <div className="relative">
                  <MapPin
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <Input
                    value={form.businessAddress}
                    onChange={(e) =>
                      updateField("businessAddress", e.target.value)
                    }
                    className="pl-9"
                  />
                </div>
              </Field>
            </div>
          </SettingsSection>
          {/* Payout Settings */}
          <SettingsSection
            title="Payout Settings"
            icon={Wallet}
            iconStyle="bg-violet-50 text-violet-700"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Payout method">
                <Select
                  value={form.payoutMethod}
                  onValueChange={(value) =>
                    updateField(
                      "payoutMethod",
                      value as SellerSettings["payoutMethod"],
                    )
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select payout method" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="Mobile Money">Mobile Money</SelectItem>
                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                    <SelectItem value="Wallet">Wallet</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Payout account">
                <Input
                  value={form.payoutAccount}
                  onChange={(e) => updateField("payoutAccount", e.target.value)}
                />
              </Field>
              <Field label="Support email">
                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <Input
                    type="email"
                    value={form.supportEmail}
                    onChange={(e) =>
                      updateField("supportEmail", e.target.value)
                    }
                    className=" pl-9"
                  />
                </div>
              </Field>
              <Field label="Support phone">
                <div className="relative">
                  <Phone
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <Input
                    value={form.supportPhone}
                    onChange={(e) =>
                      updateField("supportPhone", e.target.value)
                    }
                    className=" pl-9"
                  />
                </div>
              </Field>
            </div>
          </SettingsSection>
        </div>
        <div className="space-y-5">
          {/* Store Controls */}
          <SettingsSection
            title="Store Controls"
            icon={ShieldCheck}
            iconStyle="bg-emerald-50 text-emerald-700"
          >
            <div className="space-y-3">
              <ToggleRow
                label="Auto-accept orders"
                enabled={form.autoAcceptOrders}
                onToggle={() =>
                  updateField("autoAcceptOrders", !form.autoAcceptOrders)
                }
              />
              <ToggleRow
                label="Auto-reply messages"
                enabled={form.autoReplyMessages}
                onToggle={() =>
                  updateField("autoReplyMessages", !form.autoReplyMessages)
                }
              />
              <ToggleRow
                label="Show store address"
                enabled={form.showStoreAddress}
                onToggle={() =>
                  updateField("showStoreAddress", !form.showStoreAddress)
                }
              />
              <ToggleRow
                label="Cash on delivery"
                enabled={form.allowCashOnDelivery}
                onToggle={() =>
                  updateField("allowCashOnDelivery", !form.allowCashOnDelivery)
                }
              />
            </div>
          </SettingsSection>
          {/* Notifications */}
          <SettingsSection
            title="Notifications"
            icon={BellRing}
            iconStyle="bg-amber-50 text-amber-700"
          >
            <div className="space-y-3">
              <ToggleRow
                label="Email notifications"
                enabled={form.notificationEmail}
                onToggle={() =>
                  updateField("notificationEmail", !form.notificationEmail)
                }
              />
              <ToggleRow
                label="SMS notifications"
                enabled={form.notificationSms}
                onToggle={() =>
                  updateField("notificationSms", !form.notificationSms)
                }
              />
            </div>
            <div className="mt-4">
              <Field label="Low stock alert level">
                <Input
                  type="number"
                  min={1}
                  value={form.lowStockAlert}
                  onChange={(e) =>
                    updateField("lowStockAlert", Number(e.target.value) || 1)
                  }
                />
              </Field>
            </div>
          </SettingsSection>
        </div>
      </section>
      {modalMessage && (
        <Modal
          message={modalMessage}
          singleButton={true}
          open={true}
          onConfirm={() => setModalMessage("")}
        />
      )}
    </main>
  );
}
function SettingsSection({
  title,
  icon: Icon,
  iconStyle,
  children,
}: {
  title: string;
  icon: ElementType;
  iconStyle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-5 flex items-center gap-3">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${iconStyle}`}
        >
          <Icon size={18} />
        </div>
        <h2 className="font-bold text-slate-900">{title}</h2>
      </div>
      {children}
    </section>
  );
}
function Field({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className={labelClass}>{label}</span>
      {children}
    </label>
  );
}
function ToggleRow({
  label,
  enabled,
  onToggle,
}: {
  label: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-3">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <button
        type="button"
        onClick={onToggle}
        aria-label={`${enabled ? "Disable" : "Enable"} ${label}`}
        aria-pressed={enabled}
        className="text-slate-400 transition hover:text-emerald-700"
      >
        {enabled ? (
          <ToggleRight size={28} className="text-emerald-600" />
        ) : (
          <ToggleLeft size={28} />
        )}
      </button>
    </div>
  );
}
