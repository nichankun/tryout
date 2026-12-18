import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { auth } from "@/auth";
import { DashboardStatCard } from "@/components/dashboard/stat-card";
import { RiwayatClient, type RiwayatItem } from "@/components/dashboard/riwayat-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { db } from "@/db";
import { tryoutHistories, tryoutPackages } from "@/db/database/schema";
import { SKD_TRAINING_THRESHOLDS } from "@/lib/constants/scoring";
import { formatAttemptDuration } from "@/lib/riwayat-utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Riwayat Tryout",
  description: "Lihat riwayat, hasil analisis, dan pembahasan semua tryout SKD yang pernah kamu kerjakan.",
};

export default async function RiwayatPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/dashboard/riwayat");

  const histories = await db
    .select({
      id: tryoutHistories.id,
      packageId: tryoutHistories.packageId,
      packageTitle: tryoutPackages.title,
      skorTwk: tryoutHistories.skorTwk,
      skorTiu: tryoutHistories.skorTiu,
      skorTkp: tryoutHistories.skorTkp,
      totalSkor: tryoutHistories.totalSkor,
      isLolos: tryoutHistories.isLolos,
      startTime: tryoutHistories.startTime,
      endTime: tryoutHistories.endTime,
    })
    .from(tryoutHistories)
    .innerJoin(tryoutPackages, eq(tryoutHistories.packageId, tryoutPackages.id))
    .where(eq(tryoutHistories.userId, session.user.id))
    .orderBy(desc(tryoutHistories.endTime));

  const totalUjian = histories.length;
  let totalLolos = 0;
  let akumulasiSkor = 0;
  let skorTertinggi = 0;
  let bestPackageTitle = "";
  const uniquePackageIds = new Set<number>();

  for (const item of histories) {
    if (item.isLolos) totalLolos++;
    akumulasiSkor += item.totalSkor;
    if (item.totalSkor > skorTertinggi || !bestPackageTitle) {
      if (item.totalSkor >= skorTertinggi) {
        skorTertinggi = item.totalSkor;
        bestPackageTitle = item.packageTitle;
      }
    }
    uniquePackageIds.add(item.packageId);
  }

  const serializedHistories: RiwayatItem[] = histories.map((item) => ({
    id: item.id,
    packageId: item.packageId,
    packageTitle: item.packageTitle,
    skorTwk: item.skorTwk,
    skorTiu: item.skorTiu,
    skorTkp: item.skorTkp,
    totalSkor: item.totalSkor,
    isLolos: item.isLolos,
    endTimeIso: item.endTime.toISOString(),
    durationLabel: formatAttemptDuration(item.startTime, item.endTime),
  }));

  const avgValue = totalUjian > 0 ? akumulasiSkor / totalUjian : 0;
  const rerataSkor = Number.isInteger(avgValue) ? avgValue : Number(avgValue.toFixed(1));
  const passRate = totalUjian > 0 ? Math.round((totalLolos / totalUjian) * 100) : 0;

  const statCards = [
    {
      label: "Total Sesi",
      value: totalUjian,
      hint: `${uniquePackageIds.size} paket dikerjakan`,
      icon: BookOpen,
      tone: "default" as const,
    },
    {
      label: "Target Tercapai",
      value: totalLolos,
      hint: `${passRate}% dari total sesi`,
      icon: CheckCircle2,
      tone: totalLolos > 0 ? ("teal" as const) : ("default" as const),
    },
    {
      label: "Rerata Skor",
      value: rerataSkor,
      hint: "Dari skala maksimal 550",
      icon: TrendingUp,
      tone: "default" as const,
    },
    {
      label: "Skor Tertinggi",
      value: skorTertinggi,
      hint: bestPackageTitle || "Belum ada skor",
      icon: Trophy,
      tone: "amber" as const,
    },
  ];

  return (
    <div className="min-h-full bg-[#F4F9FD]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        {/* ── HEADER ── */}
        <header>
          <h1 className="text-lg font-semibold tracking-[-0.015em] text-slate-800 sm:text-xl">
            Riwayat Tryout
          </h1>
        </header>

        {/* ── STAT CARDS ── */}
        {totalUjian > 0 ? (
          <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Statistik riwayat">
            {statCards.map((stat) => (
              <DashboardStatCard
                key={stat.label}
                label={stat.label}
                value={stat.value}
                hint={stat.hint}
                icon={stat.icon}
                tone={stat.tone}
              />
            ))}
          </section>
        ) : null}

        {/* ── CONTENT ── */}
        {totalUjian === 0 ? (
          <Card className="w-full gap-0 rounded-2xl border border-sky-100 bg-white py-12 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
            <CardContent className="flex flex-col items-center justify-center p-0 text-center">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#269DD8]/10 text-[#269DD8]">
                <FileText className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-3.5 text-base font-bold text-slate-800">
                Belum ada riwayat tryout
              </p>
              <p className="mx-auto mt-1.5 max-w-sm px-4 text-sm text-slate-500">
                Kerjakan paket tryout pertamamu untuk melihat skor, analisis subtes, dan pembahasan lengkapnya di sini.
              </p>
              <Button
                asChild
                className="mt-5 h-10 rounded-xl bg-[#269DD8] px-5 font-semibold text-white transition-colors hover:bg-[#1A8CC8] active:bg-[#1270A0]"
              >
                <Link href="/dashboard/paket">
                  Lihat Paket Tryout
                  <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <RiwayatClient histories={serializedHistories} />
        )}

        {/* ── FOOTER ACUAN LATIHAN ── */}
        {totalUjian > 0 ? (
          <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-100 bg-white px-4 py-3 text-xs text-slate-500 sm:px-5">
            <span className="font-medium text-slate-600">
              Acuan target latihan SKD:
            </span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono font-semibold text-[#1270A0]">
              <span>TWK ≥ {SKD_TRAINING_THRESHOLDS.twk}</span>
              <span aria-hidden="true" className="text-sky-200">·</span>
              <span>TIU ≥ {SKD_TRAINING_THRESHOLDS.tiu}</span>
              <span aria-hidden="true" className="text-sky-200">·</span>
              <span>TKP ≥ {SKD_TRAINING_THRESHOLDS.tkp}</span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
