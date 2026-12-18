import { Skeleton } from "@/components/ui/skeleton";

export default function TryoutLoading() {
  return (
    <div className="min-h-screen bg-[#F4F9FD] text-slate-800 antialiased">
      {/* Header skeleton matching TryoutHeader h-12 */}
      <div className="sticky top-0 z-50 h-12 border-b border-sky-100 bg-white/95 px-3 md:px-6">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-6 w-10 rounded-md bg-sky-100/70" />
            <Skeleton className="hidden h-4 w-52 rounded bg-sky-100/60 sm:block" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-7 w-20 rounded-lg bg-sky-100/70" />
            <Skeleton className="h-7 w-7 rounded-lg bg-sky-100/60" />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-3 py-4 md:px-6 md:py-8 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-4 lg:col-span-8">
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <Skeleton className="h-3.5 w-32 rounded bg-sky-100/60" />
              <Skeleton className="h-3.5 w-36 rounded bg-sky-100/60" />
            </div>
            <Skeleton className="h-1.5 w-full rounded-full bg-sky-100" />
          </div>

          <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)]">
            <div className="flex items-center justify-between border-b border-sky-100 bg-[#F7FBFE] px-5 py-3">
              <Skeleton className="h-5 w-28 rounded bg-sky-100/70" />
              <Skeleton className="h-5 w-32 rounded-full bg-sky-100/70" />
            </div>

            <div className="space-y-5 p-6 md:p-8">
              <div className="space-y-2">
                <Skeleton className="h-4 w-full rounded bg-sky-50" />
                <Skeleton className="h-4 w-full rounded bg-sky-50" />
                <Skeleton className="h-4 w-2/3 rounded bg-sky-50" />
              </div>

              <div className="space-y-2.5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={`option-shimmer-${index}`} className="h-12 w-full rounded-xl bg-[#F7FBFE]" />
                ))}
              </div>
            </div>

            <div className="hidden items-center justify-between border-t border-sky-100 bg-[#F7FBFE] px-5 py-3 lg:flex">
              <Skeleton className="h-9 w-28 rounded-xl bg-sky-100/60" />
              <Skeleton className="h-9 w-28 rounded-xl bg-sky-100/60" />
              <Skeleton className="h-9 w-28 rounded-xl bg-sky-100/60" />
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="space-y-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)]">
            <Skeleton className="h-5 w-32 rounded bg-sky-100/70" />
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={`status-shimmer-${index}`} className="h-16 rounded-xl bg-[#F7FBFE]" />
              ))}
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: 25 }).map((_, index) => (
                <Skeleton key={`num-shimmer-${index}`} className="h-9 rounded-lg bg-[#F7FBFE]" />
              ))}
            </div>
            <Skeleton className="h-9 w-full rounded-xl bg-sky-100/70" />
          </div>
        </div>
      </div>
    </div>
  );
}
