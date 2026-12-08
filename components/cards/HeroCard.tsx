"use client";
import type { ReactNode } from "react";
interface PageHeaderCardProps {
  eyebrow?: string;
  title: string;
  description?: string;
  icon: ReactNode;
  count?: number;
  countLabel?: string;
  gradient?: string;
  iconBackground?: string;
  iconColor?: string;
  accentColor?: string;
  className?: string;
  children?: ReactNode;
}
export default function HeroCard({
  eyebrow,
  title,
  description,
  icon,
  count,
  countLabel = "item",
  gradient = "from-emerald-50 via-white to-teal-50",
  iconBackground = "bg-emerald-100",
  iconColor = "text-emerald-700",
  accentColor = "text-emerald-700",
  className = "",
  children,
}: PageHeaderCardProps) {
  return (
    <section
      className={`relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-6 shadow-sm sm:p-8 lg:mb-10 ${className}`}
    >
      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-emerald-100/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 right-24 h-32 w-32 rounded-full bg-teal-100/50 blur-3xl" />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        {/* Header content */}
        <div className="flex items-start gap-4">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${iconBackground} ${iconColor}`}
          >
            {icon}
          </div>
          <div className="min-w-0">
            {eyebrow && (
              <p
                className={`mb-1 text-xs font-bold uppercase tracking-widest ${accentColor}`}
              >
                {eyebrow}
              </p>
            )}
            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h1>
            {description && (
              <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                {description}
              </p>
            )}
            
          </div>
        </div>
        {/* Count or custom content */}
        {children ? (
          <div className="flex w-fit items-center">{children}</div>
        ) : count !== undefined && count > 0 ? (
          <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
            <span className="whitespace-nowrap">
              {count} {count === 1 ? countLabel : `${countLabel}s`}
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
