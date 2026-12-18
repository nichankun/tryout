import { Skeleton } from "@/components/ui/skeleton";

export default function CheckoutLoading() {
  return (
    <div className="min-h-screen bg-[#F4F9FD] px-4 py-6 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="space-y-2.5">
          <Skeleton className="h-4 w-36 rounded-md bg-sky-100/70" />
          <Skeleton className="h-7 w-48 rounded-lg bg-sky-100/70" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-5">
          <div className="space-y-5 md:col-span-3">
            <div className="space-y-4 rounded-2xl border border-sky-100 bg-white p-6">
              <Skeleton className="h-5 w-28 rounded-md bg-sky-100/70" />
              <Skeleton className="h-16 w-full rounded-xl bg-[#F7FBFE]" />
              <div className="space-y-2 pt-1">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={`checkout-benefit-${index}`} className="h-4 w-full rounded bg-sky-50" />
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-sky-100 bg-white p-6">
              <Skeleton className="h-5 w-36 rounded-md bg-sky-100/70" />
              <div className="grid grid-cols-3 gap-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={`checkout-method-${index}`} className="h-20 rounded-xl bg-[#F7FBFE]" />
                ))}
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="space-y-4 rounded-2xl border border-sky-100 bg-white p-6">
              <Skeleton className="h-5 w-36 rounded-md bg-sky-100/70" />
              <Skeleton className="h-24 w-full rounded-xl bg-[#F7FBFE]" />
              <Skeleton className="h-10 w-full rounded-xl bg-sky-100/70" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
