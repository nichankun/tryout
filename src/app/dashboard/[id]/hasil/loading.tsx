import { Skeleton } from "@/components/ui/skeleton";

export default function HasilLoading() {
  return (
    <div className="min-h-full bg-[#F4F9FD]">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-6 w-44 rounded-lg bg-sky-100/70" />
          <Skeleton className="h-7 w-24 rounded-lg bg-sky-100/70" />
        </div>

        <Skeleton className="h-56 w-full rounded-2xl border border-sky-100 bg-white" />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton
              key={`hasil-subtest-${index}`}
              className="h-60 rounded-2xl border border-sky-100 bg-white"
            />
          ))}
        </div>

        <Skeleton className="h-20 w-full rounded-2xl border border-sky-100 bg-white" />
      </div>
    </div>
  );
}
