/**
 * app/riwayat/page.tsx
 */

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { tryoutHistories, tryoutPackages } from "@/db/database/schema";
import { eq, desc } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DashboardStatCard } from "@/components/dashboard/stat-card";
import {
  CheckCircle2, XCircle, BarChart3,
  ChevronRight, FileText, ArrowRight,
  Trophy, TrendingUp, BookOpen,
} from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";

// ==========================================
// KONSTANTA & KONFIGURASI
// ==========================================
const APP_CONFIG = {
  name: "ASNPedia",
  locale: "id-ID",
} as const;

const EXAM_THRESHOLDS = {
  passingGrade: { twk: 65, tiu: 80, tkp: 166 },
} as const;

const ROUTES = {
  loginRedirect: "/login?callbackUrl=/dashboard/riwayat",
  packages: "/dashboard/paket",
  detailHasil: (packageId: number, historyId: string) =>
    `/dashboard/${packageId}/hasil?historyId=${historyId}`,
} as const;

const TEXT_CONTENT = {
  metaTitle: "Riwayat Tryout",
  metaDesc: "Lihat riwayat dan hasil semua tryout SKD yang pernah kamu kerjakan.",
  title: "Riwayat Tryout",
  subtitle: "Semua tryout SKD yang pernah kamu kerjakan",
  statTotalExams: "Total Ujian",
  statPassed: "Lolos",
  statAvgScore: "Rerata Skor",
  statHighScore: "Skor Tertinggi",
  emptyStateTitle: "Belum ada riwayat tryout",
  emptyStateDesc: "Kerjakan tryout pertamamu dan hasilnya akan muncul di sini.",
  emptyStateBtn: "Mulai Tryout",
  tableHeaderSummary: (count: number) => `${count} Ujian Tercatat`,
  thPackage: "Paket",
  thTwk: "TWK",
  thTiu: "TIU",
  thTkp: "TKP",
  thTotal: "Total",
  thStatus: "Status",
  thDate: "Tanggal",
  thAction: "Aksi",
  badgePassed: "Lolos",
  badgeFailed: "Belum",
  btnDetail: "Detail",
  footerThresholds: "Passing grade BKN:",
} as const;

export const metadata: Metadata = {
  title: TEXT_CONTENT.metaTitle,
  description: TEXT_CONTENT.metaDesc,
};

// ==========================================
// SINGLETON FORMATTER
// ==========================================
const dateTimeFormatter = new Intl.DateTimeFormat(APP_CONFIG.locale, {
  day: "numeric", month: "long", year: "numeric",
  hour: "2-digit", minute: "2-digit",
});

function formatTanggal(date: Date | null): string {
  if (!date) return "-";
  return dateTimeFormatter.format(date);
}

// ==========================================
// KOMPONEN UTAMA
// ==========================================
export default async function RiwayatPage() {
  const session = await auth();
  if (!session?.user?.id) redirect(ROUTES.loginRedirect);

  const histories = await db
    .select({
      id:            tryoutHistories.id,
      packageId:     tryoutHistories.packageId,
      packageTitle:  tryoutPackages.title,
      skorTwk:       tryoutHistories.skorTwk,
      skorTiu:       tryoutHistories.skorTiu,
      skorTkp:       tryoutHistories.skorTkp,
      totalSkor:     tryoutHistories.totalSkor,
      isLolos:       tryoutHistories.isLolos,
      endTime:       tryoutHistories.endTime,
    })
    .from(tryoutHistories)
    .innerJoin(tryoutPackages, eq(tryoutHistories.packageId, tryoutPackages.id))
    .where(eq(tryoutHistories.userId, session.user.id))
    .orderBy(desc(tryoutHistories.endTime));

  const totalUjian = histories.length;
  let totalLolos = 0;
  let akumulasiSkor = 0;
  let skorTertinggi = 0;

  for (const r of histories) {
    if (r.isLolos) totalLolos++;
    akumulasiSkor += r.totalSkor;
    if (r.totalSkor > skorTertinggi) skorTertinggi = r.totalSkor;
  }

  const rerataSkor = totalUjian > 0 ? Math.round(akumulasiSkor / totalUjian) : 0;

  // Warna aksen metrik mengikuti ringkasan dashboard.
  const STAT_CARDS = [
    {
      label: TEXT_CONTENT.statTotalExams,
      value: totalUjian,
      icon: BookOpen,
    },
    {
      label: TEXT_CONTENT.statPassed,
      value: totalLolos,
      icon: CheckCircle2,
    },
    {
      label: TEXT_CONTENT.statAvgScore,
      value: rerataSkor,
      icon: TrendingUp,
    },
    {
      label: TEXT_CONTENT.statHighScore,
      value: skorTertinggi,
      icon: Trophy,
    },
  ] as const;

  return (
    <div className="min-h-full bg-[#F4F9FD]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header>
          <h1 className="text-2xl font-bold tracking-[-0.025em] text-slate-800 sm:text-[1.75rem]">
            {TEXT_CONTENT.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
            {TEXT_CONTENT.subtitle}
          </p>
        </header>

        {/* ── STAT CARDS ── */}
        {totalUjian > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {STAT_CARDS.map((s) => (
              <DashboardStatCard
                key={s.label}
                label={s.label}
                value={s.value}
                icon={s.icon}
              />
            ))}
          </div>
        )}

      {/* ── TABEL / EMPTY STATE ── */}
      {totalUjian === 0 ? (
        <Card className="w-full gap-0 rounded-2xl border border-sky-100 bg-white py-10 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
          <CardContent className="flex flex-col items-center justify-center p-0 text-center">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#269DD8]/10 text-[#269DD8]">
              <FileText className="size-5" aria-hidden />
            </span>
            <p className="mt-3 text-base font-bold text-slate-800">
              {TEXT_CONTENT.emptyStateTitle}
            </p>
            <p className="mx-auto mt-1 max-w-sm px-4 text-sm text-slate-500">
              {TEXT_CONTENT.emptyStateDesc}
            </p>
            <Button
              asChild
              className="mt-5 h-10 rounded-xl bg-[#269DD8] px-4 font-semibold text-white transition-colors hover:bg-[#1A8CC8] active:bg-[#1270A0]"
            >
              <Link href={ROUTES.packages}>
                {TEXT_CONTENT.emptyStateBtn}
                <ArrowRight className="ml-2 size-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <section className="space-y-3 lg:hidden" aria-label="Daftar riwayat tryout">
            <div className="flex items-center gap-2 px-1 py-1 text-sm font-bold text-slate-800">
              <BarChart3 className="size-4 text-[#269DD8]" aria-hidden="true" />
              <span>{TEXT_CONTENT.tableHeaderSummary(totalUjian)}</span>
            </div>

            {histories.map((item) => {
              const scoreCards = [
                {
                  label: TEXT_CONTENT.thTwk,
                  score: item.skorTwk,
                  colors: "border border-sky-100 bg-[#F7FBFE] text-slate-600",
                  scoreColor: item.skorTwk >= EXAM_THRESHOLDS.passingGrade.twk ? "text-teal-700" : "text-red-600",
                },
                {
                  label: TEXT_CONTENT.thTiu,
                  score: item.skorTiu,
                  colors: "border border-sky-100 bg-[#F7FBFE] text-slate-600",
                  scoreColor: item.skorTiu >= EXAM_THRESHOLDS.passingGrade.tiu ? "text-teal-700" : "text-red-600",
                },
                {
                  label: TEXT_CONTENT.thTkp,
                  score: item.skorTkp,
                  colors: "border border-sky-100 bg-[#F7FBFE] text-slate-600",
                  scoreColor: item.skorTkp >= EXAM_THRESHOLDS.passingGrade.tkp ? "text-teal-700" : "text-red-600",
                },
                {
                  label: TEXT_CONTENT.thTotal,
                  score: item.totalSkor,
                  colors: "border border-sky-100 bg-[#269DD8]/8 text-[#1270A0]",
                  scoreColor: "text-slate-800",
                },
              ];
              const StatusIcon = item.isLolos ? CheckCircle2 : XCircle;

              return (
                <Card
                  key={item.id}
                  className="gap-0 rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_10px_28px_-22px_rgba(18,112,160,0.2)]"
                >
                  <CardContent className="space-y-4 p-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-800">
                          {item.packageTitle}
                        </p>
                        <time className="mt-1 block text-xs text-slate-500" dateTime={item.endTime?.toISOString()}>
                          {formatTanggal(item.endTime)}
                        </time>
                      </div>
                      <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                        item.isLolos
                          ? "border-teal-200 bg-teal-50 text-teal-700"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }`}>
                        <StatusIcon className="size-3.5" aria-hidden="true" />
                        {item.isLolos ? TEXT_CONTENT.badgePassed : TEXT_CONTENT.badgeFailed}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2" aria-label="Rincian skor">
                      {scoreCards.map((scoreCard) => (
                        <div key={scoreCard.label} className={`rounded-xl px-2 py-2.5 text-center ${scoreCard.colors}`}>
                          <span className="block text-[10px] font-semibold opacity-80">{scoreCard.label}</span>
                          <span className={`mt-1 block font-mono text-sm font-bold ${scoreCard.scoreColor}`}>
                            {scoreCard.score}
                          </span>
                        </div>
                      ))}
                    </div>

                    <Button
                      variant="outline"
                      asChild
                      className="h-10 w-full justify-between rounded-xl border-sky-200 bg-white px-3 font-semibold text-[#1270A0] hover:bg-[#269DD8]/8 hover:text-[#1270A0]"
                    >
                      <Link href={ROUTES.detailHasil(item.packageId, item.id)}>
                        {TEXT_CONTENT.btnDetail}
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </section>

        <Card className="hidden w-full gap-0 overflow-hidden rounded-2xl border border-sky-100 bg-white py-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0 lg:block">
          {/* Card header */}
          <CardHeader className="border-b border-sky-100 bg-[#F7FBFE] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#269DD8]" aria-hidden />
              <span className="text-sm font-bold text-slate-800">
                {TEXT_CONTENT.tableHeaderSummary(totalUjian)}
              </span>
            </div>
          </CardHeader>

          {/* Menambahkan wrapper overflow-x-auto agar tabel responsif */}
          <CardContent className="overflow-x-auto p-0">
            <div className="min-w-200">
              <Table>
                <TableHeader className="bg-[#F7FBFE]/70">
                  <TableRow className="border-b border-sky-100 hover:bg-transparent">
                    <TableHead className="whitespace-nowrap px-4 font-bold text-slate-700">{TEXT_CONTENT.thPackage}</TableHead>
                    <TableHead className="px-2 text-center font-bold text-slate-700">{TEXT_CONTENT.thTwk}</TableHead>
                    <TableHead className="px-2 text-center font-bold text-slate-700">{TEXT_CONTENT.thTiu}</TableHead>
                    <TableHead className="px-2 text-center font-bold text-slate-700">{TEXT_CONTENT.thTkp}</TableHead>
                    <TableHead className="px-4 text-center font-bold text-slate-700">{TEXT_CONTENT.thTotal}</TableHead>
                    <TableHead className="px-4 text-center font-bold text-slate-700">{TEXT_CONTENT.thStatus}</TableHead>
                    <TableHead className="px-4 text-right font-bold text-slate-700">{TEXT_CONTENT.thDate}</TableHead>
                    <TableHead className="px-4 text-center font-bold text-slate-700">{TEXT_CONTENT.thAction}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {histories.map((item) => (
                    <TableRow key={item.id} className="border-b border-sky-100/70 hover:bg-[#F7FBFE]">
                      <TableCell className="px-4">
                        <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                          {item.packageTitle}
                        </p>
                      </TableCell>

                      {/* Skor TWK */}
                      <TableCell className="px-2 text-center">
                        <span className={`font-mono text-sm font-bold ${
                          item.skorTwk >= EXAM_THRESHOLDS.passingGrade.twk
                            ? "text-teal-600"
                            : "text-red-600"
                        }`}>
                          {item.skorTwk}
                        </span>
                      </TableCell>

                      {/* Skor TIU */}
                      <TableCell className="px-2 text-center">
                        <span className={`font-mono text-sm font-bold ${
                          item.skorTiu >= EXAM_THRESHOLDS.passingGrade.tiu
                            ? "text-teal-600"
                            : "text-red-600"
                        }`}>
                          {item.skorTiu}
                        </span>
                      </TableCell>

                      {/* Skor TKP */}
                      <TableCell className="px-2 text-center">
                        <span className={`font-mono text-sm font-bold ${
                          item.skorTkp >= EXAM_THRESHOLDS.passingGrade.tkp
                            ? "text-teal-600"
                            : "text-red-600"
                        }`}>
                          {item.skorTkp}
                        </span>
                      </TableCell>

                      {/* Total skor */}
                      <TableCell className="px-4 text-center">
                        <span className="font-mono text-base font-bold text-slate-800">
                          {item.totalSkor}
                        </span>
                      </TableCell>

                      {/* Status badge */}
                      <TableCell className="px-4 text-center">
                        {item.isLolos ? (
                          <span className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-700">
                            <CheckCircle2 className="h-3 w-3" />
                            {TEXT_CONTENT.badgePassed}
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                            <XCircle className="h-3 w-3" />
                            {TEXT_CONTENT.badgeFailed}
                          </span>
                        )}
                      </TableCell>

                      {/* Tanggal */}
                      <TableCell className="whitespace-nowrap px-4 text-right text-xs text-slate-500">
                        {formatTanggal(item.endTime)}
                      </TableCell>

                      {/* Tombol detail */}
                      <TableCell className="px-4 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          className="gap-1 whitespace-nowrap font-semibold text-[#269DD8] hover:bg-[#269DD8]/10 hover:text-[#1270A0]"
                        >
                          <Link href={ROUTES.detailHasil(item.packageId, item.id)}>
                            {TEXT_CONTENT.btnDetail}
                            <ChevronRight className="h-3 w-3" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        </>
      )}

      {/* ── FOOTER PASSING GRADE ── */}
      {totalUjian > 0 && (
        <div className="flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-xl border border-sky-100 bg-white px-4 py-3 text-xs text-slate-500">
          <span className="w-full text-center font-semibold text-slate-700 sm:w-auto">{TEXT_CONTENT.footerThresholds}</span>
          <span className="font-mono font-bold text-[#1270A0]">TWK ≥ {EXAM_THRESHOLDS.passingGrade.twk}</span>
          <span className="hidden text-sky-200 sm:inline">·</span>
          <span className="font-mono font-bold text-[#1270A0]">TIU ≥ {EXAM_THRESHOLDS.passingGrade.tiu}</span>
          <span className="hidden text-sky-200 sm:inline">·</span>
          <span className="font-mono font-bold text-[#1270A0]">TKP ≥ {EXAM_THRESHOLDS.passingGrade.tkp}</span>
        </div>
      )}

      </div>
    </div>
  );
}
