import { Skeleton } from "@/components/ui/skeleton";

export default function RiwayatLoading() {
  return (
    <div className="min-h-full bg-[#F4F9FD]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <Skeleton className="h-7 w-36 rounded-lg bg-sky-100/70" />

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton
              key={`riwayat-stat-${index}`}
              className="h-24 rounded-2xl border border-sky-100 bg-white"
            />
          ))}
        </div>

        <Skeleton className="h-16 w-full rounded-2xl border border-sky-100 bg-white" />

        <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)]">
          <div className="border-b border-sky-100 bg-[#F7FBFE] px-5 py-3.5">
            <Skeleton className="h-5 w-40 rounded-md bg-sky-100/70" />
          </div>
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton
                key={`riwayat-row-${index}`}
                className="h-12 w-full rounded-xl bg-[#F7FBFE]"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
