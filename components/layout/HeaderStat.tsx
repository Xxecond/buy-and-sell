import type { LucideIcon } from "lucide-react";
export interface HeaderStat {
  label: string;
  value: string | number;
  icon?: LucideIcon;
}
interface HeaderCardProps {
  eyebrow?: string;
  title: string;
  description: string;
  icon?: LucideIcon;
  stats?: HeaderStat[];
  className?: string;
}
export default function HeaderStat({
  eyebrow,
  title,
  description,
  icon: Icon,
  stats = [],
  className = "",
}: HeaderCardProps) {
  return (
    <section
      className={`relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 ${className}`}
    >
      {/* Decorative backgrounds */}
      <div
        aria-hidden="true"
        className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-20 -z-10 h-80 w-80 rounded-full bg-teal-300/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute right-[15%] top-1/2 -z-10 hidden h-24 w-24 rounded-full border border-white/10 lg:block"
      />
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
        <div className="max-w-3xl">
          {eyebrow && (
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3.5 py-1.5 backdrop-blur-sm">
              {Icon && <Icon size={14} className="text-emerald-300" />}
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                {eyebrow}
              </span>
            </div>
          )}
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-emerald-100/90 sm:text-lg">
            {description}
          </p>
          {stats.length > 0 && (
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
              {stats.map((stat) => {
                const StatIcon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="flex items-center gap-2 text-sm text-emerald-200"
                  >
                    {StatIcon ? (
                      <StatIcon
                        size={16}
                        className="shrink-0 text-emerald-300"
                      />
                    ) : (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-300" />
                    )}
                    <span>
                      <span className="font-semibold text-white">
                        {stat.value}
                      </span>{" "}
                      {stat.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
