import { ClipboardList, Clock3 } from "lucide-react";

/** Shared container classes for tryout package cards across landing and dashboard. */
export const PACKAGE_CARD_CLASS =
  "group flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#269DD8]/45 hover:shadow-[0_18px_40px_-24px_rgba(38,157,216,0.26)] motion-reduce:transform-none motion-reduce:transition-none";

interface PackageMetaChipsProps {
  questionCount: number;
  durationMinutes: number;
}

/** Displays question count and exam duration chips inside a package card. */
export function PackageMetaChips({
  questionCount,
  durationMinutes,
}: PackageMetaChipsProps) {
  return (
    <div className="mt-auto grid grid-cols-2 gap-2 border-t border-sky-100 pt-3.5">
      <div className="flex items-center gap-2 rounded-xl border border-sky-100 bg-[#F7FBFE] px-3 py-2 text-xs font-semibold text-slate-700">
        <ClipboardList className="size-4 shrink-0 text-[#269DD8]" aria-hidden="true" />
        <span>{questionCount} soal</span>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-sky-100 bg-[#F7FBFE] px-3 py-2 text-xs font-semibold text-slate-700">
        <Clock3 className="size-4 shrink-0 text-[#269DD8]" aria-hidden="true" />
        <span>{durationMinutes} menit</span>
      </div>
    </div>
  );
}
