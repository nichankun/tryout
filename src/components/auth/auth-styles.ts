export const AUTH_INPUT_CLASS =
  "h-11 rounded-xl border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus-visible:border-[#269DD8] focus-visible:ring-2 focus-visible:ring-[#269DD8]/20 md:text-sm";

export const AUTH_SUBMIT_BUTTON_CLASS =
  "h-11 w-full rounded-xl bg-[#269DD8] text-sm font-semibold text-white shadow-[0_10px_24px_-14px_rgba(18,112,160,0.65)] transition-colors hover:bg-[#1A8CC8] active:bg-[#1270A0]";

export function getAuthLabelClass(hasError: boolean): string {
  return `text-[13px] font-semibold ${hasError ? "text-destructive" : "text-slate-700"}`;
}
