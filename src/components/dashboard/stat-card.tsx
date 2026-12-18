import type { LucideIcon } from "lucide-react";

interface DashboardStatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
  tone?: "default" | "teal" | "rose" | "amber";
  className?: string;
}

const TONE_STYLES = {
  default: {
    iconWrap: "bg-[#269DD8]/10 text-[#269DD8]",
    valueText: "text-slate-800",
  },
  teal: {
    iconWrap: "bg-teal-50 text-teal-600",
    valueText: "text-teal-700",
  },
  rose: {
    iconWrap: "bg-red-50 text-red-600",
    valueText: "text-red-700",
  },
  amber: {
    iconWrap: "bg-amber-50 text-amber-600",
    valueText: "text-amber-700",
  },
} as const;

export function DashboardStatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "default",
  className = "",
}: DashboardStatCardProps) {
  const styles = TONE_STYLES[tone];

  return (
    <div
      className={`flex flex-col justify-between gap-2.5 rounded-2xl border border-sky-100 bg-white p-3.5 shadow-[0_10px_28px_-22px_rgba(18,112,160,0.2)] sm:flex-row sm:items-center sm:justify-start sm:gap-3.5 sm:px-5 sm:py-4 ${className}`}
    >
      <div className="flex items-center justify-between sm:block">
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-11 ${styles.iconWrap}`}
        >
          <Icon className="size-4 sm:size-5" aria-hidden="true" />
        </span>
        <span
          className={`font-mono text-xl font-bold tracking-tight tabular-nums sm:hidden ${styles.valueText}`}
        >
          {value}
        </span>
      </div>
      <div className="min-w-0">
        <span className="block text-xs font-medium leading-snug text-slate-500">
          {label}
        </span>
        <span
          className={`mt-0.5 hidden truncate font-mono text-xl font-bold tracking-tight tabular-nums sm:block ${styles.valueText}`}
        >
          {value}
        </span>
        {hint ? (
          <span className="mt-0.5 block text-[11px] font-medium leading-snug text-slate-400">
            {hint}
          </span>
        ) : null}
      </div>
    </div>
  );
}
