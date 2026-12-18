import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { TryoutGrid } from "@/components/dashboard/tryout-grid";
import { getDashboardTryoutData } from "@/lib/dashboard-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Paket Tryout" };

export default async function DashboardPackagesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { volumes } = await getDashboardTryoutData(session.user.id);

  return (
    <div className="min-h-full bg-[#F4F9FD]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <header>
          <h1 className="text-lg font-semibold tracking-[-0.015em] text-slate-800 sm:text-xl">
            Paket Tryout
          </h1>
        </header>

        <TryoutGrid volumes={volumes} />
      </div>
    </div>
  );
}
