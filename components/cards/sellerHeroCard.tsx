import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
interface HeaderCardProps {
  eyebrow?: string;
  title: string;
  description: string;
  icon: LucideIcon;
  rightContent?: ReactNode;
  className?: string;
}
export default function SellerHeroCard({
  eyebrow = "Seller Center",
  title,
  description,
  icon: Icon,
  rightContent,
  className = "",
}: HeaderCardProps) {
  return (
    <section
      className={`mb-7 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-950 px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-8 ${className}`}
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
              <Icon size={17} className="text-emerald-200" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-200">
              {eyebrow}
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50/80 sm:text-base">
            {description}
          </p>
        </div>
        {rightContent && (
          <div className="shrink-0">{rightContent}</div>
        )}
      </div>
    </section>
  );
}