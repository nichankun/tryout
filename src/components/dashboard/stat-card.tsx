import type { LucideIcon } from "lucide-react";

interface DashboardStatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  className?: string;
}

export function DashboardStatCard({
  label,
  value,
  icon: Icon,
  className = "",
}: DashboardStatCardProps) {
  return (
    <div
      className={`flex items-center gap-3.5 rounded-2xl border border-sky-100 bg-white px-4 py-3.5 shadow-[0_10px_28px_-22px_rgba(18,112,160,0.2)] sm:px-5 sm:py-4 ${className}`}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#269DD8]/10 text-[#269DD8] sm:size-11">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <span className="block text-xs font-medium text-slate-500">{label}</span>
        <span className="mt-0.5 block truncate font-mono text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
          {value}
        </span>
      </div>
    </div>
  );
}
