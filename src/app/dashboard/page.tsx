import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Clock3,
  FileText,
  KeyRound,
  Layers3,
} from "lucide-react";
import { auth } from "@/auth";
import { DashboardStatCard } from "@/components/dashboard/stat-card";
import { getDashboardTryoutData } from "@/lib/dashboard-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Ringkasan" };

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { availableCount, durationMinutes, recentHistory, unlockedCount } =
    await getDashboardTryoutData(session.user.id);
  const firstName = session.user.name?.trim().split(/\s+/)[0] || "Pengguna";

  const metrics = [
    {
      label: "Paket tersedia",
      value: String(availableCount),
      icon: Layers3,
    },
    {
      label: "Akses aktif",
      value: String(unlockedCount),
      icon: KeyRound,
    },
    {
      label: "Durasi simulasi",
      value: `${durationMinutes} menit`,
      icon: Clock3,
    },
  ];

  return (
    <div className="min-h-full bg-[#F4F9FD]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-[-0.025em] text-slate-800 sm:text-[1.75rem]">
              Halo, {firstName}
            </h1>
            <Badge className="h-6 rounded-full border-0 bg-[#269DD8]/12 px-2.5 text-[11px] font-bold tracking-wide text-[#1270A0] hover:bg-[#269DD8]/12">
              SKD CPNS
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Siap melanjutkan persiapan simulasi CAT hari ini?
          </p>
        </header>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4" aria-label="Ringkasan akun">
          {metrics.map((metric) => (
            <DashboardStatCard
              key={metric.label}
              label={metric.label}
              value={metric.value}
              icon={metric.icon}
              className={metric.label === "Durasi simulasi" ? "col-span-2 sm:col-span-1" : ""}
            />
          ))}
        </section>

        <section className="grid gap-5 lg:grid-cols-[1.35fr_0.95fr]" aria-label="Mulai latihan dan hasil terbaru">
          <Card className="flex flex-col justify-between rounded-2xl border border-sky-100 bg-white p-6 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0 sm:p-7">
            <div>
              <span className="inline-flex items-center rounded-full bg-[#269DD8]/10 px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#1270A0]">
                Simulasi CAT
              </span>
              <CardTitle className="mt-3.5 text-xl font-bold tracking-[-0.02em] text-slate-800 sm:text-2xl">
                Mulai latihan
              </CardTitle>
              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500 sm:text-[0.9375rem]">
                Pilih paket latihan sesuai targetmu dan kerjakan simulasi berbatas waktu lengkap dengan pembahasan.
              </p>
              <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-slate-500">
                <span>110 Soal TWK·TIU·TKP</span>
                <span aria-hidden="true" className="text-sky-300">·</span>
                <span>Timer {durationMinutes} Menit</span>
                <span aria-hidden="true" className="text-sky-300">·</span>
                <span>Skor &amp; Pembahasan</span>
              </p>
            </div>

            <div className="mt-6">
              <Button
                asChild
                className="h-11 rounded-xl bg-[#269DD8] px-5 text-sm font-semibold text-white shadow-[0_10px_24px_-14px_rgba(18,112,160,0.65)] transition-colors hover:bg-[#1A8CC8] active:bg-[#1270A0]"
              >
                <Link href="/dashboard/paket">
                  Lihat paket tryout
                  <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Card>

          <Card className="flex flex-col rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
            <CardHeader className="flex flex-row items-center gap-3 px-6 pb-2 pt-6">
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#269DD8]/10 text-[#269DD8]">
                <FileText className="size-[18px]" aria-hidden="true" />
              </span>
              <CardTitle className="text-base font-bold tracking-tight text-slate-800">
                Hasil latihan
              </CardTitle>
            </CardHeader>

            {recentHistory ? (
              <CardContent className="flex flex-1 flex-col justify-between px-6 pb-6 pt-3">
                <div>
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        Tryout terakhir · {recentHistory.packageTitle}
                      </p>
                      <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-slate-800">
                        {recentHistory.history.totalSkor}
                      </p>
                    </div>
                    <Badge
                      className={
                        recentHistory.history.isLolos
                          ? "rounded-full border-0 bg-teal-50 text-teal-700 hover:bg-teal-50"
                          : "rounded-full border-0 bg-amber-50 text-amber-700 hover:bg-amber-50"
                      }
                    >
                      {recentHistory.history.isLolos ? "Target tercapai" : "Terus berlatih"}
                    </Badge>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-sky-100 pt-4 text-xs">
                    {[
                      ["TWK", recentHistory.history.skorTwk],
                      ["TIU", recentHistory.history.skorTiu],
                      ["TKP", recentHistory.history.skorTkp],
                    ].map(([label, score]) => (
                      <span
                        key={label}
                        className="rounded-xl border border-sky-100 bg-[#F7FBFE] px-2.5 py-2 text-center"
                      >
                        <span className="block font-medium text-slate-500">{label}</span>
                        <span className="mt-0.5 block font-mono text-sm font-bold text-slate-800">
                          {score}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/dashboard/${recentHistory.packageId}/hasil?historyId=${recentHistory.history.id}`}
                  className="mt-4 inline-flex w-fit items-center gap-1 text-xs font-semibold text-[#269DD8] transition-colors hover:text-[#1270A0] hover:underline"
                >
                  Lihat hasil lengkap
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </CardContent>
            ) : (
              <CardContent className="flex flex-1 flex-col justify-between px-6 pb-6 pt-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Belum ada hasil latihan
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Skor TWK, TIU, dan TKP akan muncul di sini setelah kamu menyelesaikan satu sesi tryout.
                  </p>
                </div>

                <div
                  aria-label="Pratinjau kategori skor"
                  className="mt-5 grid grid-cols-3 gap-2"
                >
                  {["TWK", "TIU", "TKP"].map((category) => (
                    <span
                      key={category}
                      className="rounded-xl border border-sky-100 bg-[#F7FBFE] px-2 py-2.5 text-center"
                    >
                      <span className="block text-[11px] font-semibold text-slate-500">
                        {category}
                      </span>
                      <span className="mt-0.5 block font-mono text-sm font-bold text-slate-400">
                        —
                      </span>
                    </span>
                  ))}
                </div>
              </CardContent>
            )}
          </Card>
        </section>
      </div>
    </div>
  );
}
