import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { TryoutGrid } from "@/components/dashboard/tryout-grid";
import { getDashboardTryoutData } from "@/lib/dashboard-data";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Paket Tryout" };

export default async function DashboardPackagesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { availableCount, volumes } = await getDashboardTryoutData(session.user.id);

  return (
    <div className="min-h-full bg-[#F4F9FD]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-[-0.025em] text-slate-800 sm:text-[1.75rem]">
                Paket tryout
              </h1>
              <Badge className="h-6 rounded-full border-0 bg-[#269DD8]/12 px-2.5 text-[11px] font-bold tracking-wide text-[#1270A0] hover:bg-[#269DD8]/12">
                {availableCount} paket tersedia
              </Badge>
            </div>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
              Pilih paket untuk melihat status akses, jumlah soal, dan memulai simulasi SKD.
            </p>
          </div>
        </header>

        <TryoutGrid volumes={volumes} />
      </div>
    </div>
  );
}
