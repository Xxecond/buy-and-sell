"use client";

import type { ReactNode } from "react";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui";

type SaveChangesCardProps = {
  title: string;
  description: string;
  primaryLabel: string;
  onPrimaryAction: () => void;
  onCancel?: () => void;
  cancelLabel?: string;
  icon?: ReactNode;
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  primaryVariant?: "default" | "special";
  className?: string;
};

export default function SaveChangesCard({
  title,
  description,
  primaryLabel,
  onPrimaryAction,
  onCancel,
  cancelLabel = "Cancel",
  icon,
  loading = false,
  loadingLabel = "Saving...",
  disabled = false,
  primaryVariant = "special",
  className = "",
}: SaveChangesCardProps) {
  return (
    <section
      className={`rounded-2xl bg-slate-900 p-5 text-white shadow-sm sm:p-6 ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600">
          {icon ?? <Save size={19} />}
        </div>
        <div>
          <h2 className="font-bold">{title}</h2>
          <p className="mt-1 text-sm leading-5 text-slate-400">{description}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-col justify-end gap-2 sm:flex-row">
        <Button
          type="button"
          onClick={onPrimaryAction}
          disabled={disabled || loading}
          variant={primaryVariant}
          className="w-auto"
        >
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              {loadingLabel}
            </>
          ) : (
            <>
              {icon ?? <Save size={17} />}
              {primaryLabel}
            </>
          )}
        </Button>
        {onCancel && (
          <Button
            variant="outline"
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="w-auto text-white"
          >
            {cancelLabel}
          </Button>
        )}
      </div>
    </section>
  );
}
