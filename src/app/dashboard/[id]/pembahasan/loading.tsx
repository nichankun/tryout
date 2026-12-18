import { Skeleton } from "@/components/ui/skeleton";

export default function PembahasanLoading() {
  return (
    <div className="min-h-full bg-[#F4F9FD]">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-6 w-44 rounded-lg bg-sky-100/70" />
          <Skeleton className="h-7 w-20 rounded-lg bg-sky-100/70" />
        </div>

        <Skeleton className="h-7 w-52 rounded-lg bg-sky-100/70" />

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton
              key={`pembahasan-stat-${index}`}
              className="h-24 rounded-2xl border border-sky-100 bg-white"
            />
          ))}
        </div>

        <Skeleton className="h-16 w-full rounded-2xl border border-sky-100 bg-white" />

        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={`pembahasan-group-${index}`}
            className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)]"
          >
            <div className="border-b border-sky-100 bg-[#F7FBFE] px-5 py-3.5">
              <Skeleton className="h-5 w-48 rounded-md bg-sky-100/70" />
            </div>
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((__, row) => (
                <Skeleton
                  key={`pembahasan-row-${index}-${row}`}
                  className="h-14 w-full rounded-xl bg-[#F7FBFE]"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
