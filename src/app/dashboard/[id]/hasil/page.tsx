import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock3,
  FileCheck2,
  History,
} from "lucide-react";
import { z } from "zod";
import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { db } from "@/db";
import { questions, tryoutHistories, tryoutPackages } from "@/db/database/schema";
import type { QuestionCategory } from "@/lib/constants/question-categories";
import { SKD_TRAINING_THRESHOLDS } from "@/lib/constants/scoring";
import {
  calcScorePercent,
  formatAttemptDuration,
  formatRiwayatDate,
  SKD_SUBTEST_DETAILS,
} from "@/lib/riwayat-utils";
import { isValidUuid, parsePositiveIntId } from "@/lib/validation";

export const dynamic = "force-dynamic";

const ChoicesSchema = z.array(z.object({ opsi: z.string(), poin: z.number() }));

interface HasilPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ historyId?: string }>;
}

interface SubtestStat {
  code: QuestionCategory;
  title: string;
  skor: number;
  passingGrade: number;
  maksimal: number;
  status: boolean;
  gap: number;
  topics: string;
  totalQuestions: number;
  answered: number;
  optimalCount: number;
  incorrect: number;
  unanswered: number;
}

export async function generateMetadata({ params }: HasilPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const volumeId = parsePositiveIntId(resolvedParams.id);
  const packageData = volumeId
    ? await db.query.tryoutPackages.findFirst({
        where: eq(tryoutPackages.id, volumeId),
        columns: { title: true },
      })
    : null;

  return { title: packageData ? `Hasil ${packageData.title}` : "Hasil Tryout" };
}

export default async function HasilTryoutPage({ params, searchParams }: HasilPageProps) {
  const [resolvedParams, resolvedSearch, session] = await Promise.all([
    params,
    searchParams,
    auth(),
  ]);

  const volumeId = parsePositiveIntId(resolvedParams.id);
  if (!volumeId) notFound();
  if (resolvedSearch.historyId && !isValidUuid(resolvedSearch.historyId)) notFound();

  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/dashboard/${volumeId}/hasil`);
  }

  const [riwayat, packageQuestions, packageData, recentAttempts] = await Promise.all([
    db.query.tryoutHistories.findFirst({
      where: and(
        eq(tryoutHistories.userId, session.user.id),
        eq(tryoutHistories.packageId, volumeId),
        resolvedSearch.historyId ? eq(tryoutHistories.id, resolvedSearch.historyId) : undefined,
      ),
      orderBy: [desc(tryoutHistories.endTime)],
      columns: {
        id: true,
        skorTwk: true,
        skorTiu: true,
        skorTkp: true,
        totalSkor: true,
        isLolos: true,
        jawabanSiswa: true,
        startTime: true,
        endTime: true,
      },
    }),
    db
      .select({
        id: questions.id,
        kategori: questions.kategori,
        pilihan: questions.pilihan,
      })
      .from(questions)
      .where(eq(questions.packageId, volumeId)),
    db.query.tryoutPackages.findFirst({
      where: eq(tryoutPackages.id, volumeId),
      columns: { title: true },
    }),
    db
      .select({
        id: tryoutHistories.id,
        totalSkor: tryoutHistories.totalSkor,
        isLolos: tryoutHistories.isLolos,
        endTime: tryoutHistories.endTime,
      })
      .from(tryoutHistories)
      .where(
        and(
          eq(tryoutHistories.userId, session.user.id),
          eq(tryoutHistories.packageId, volumeId),
        ),
      )
      .orderBy(desc(tryoutHistories.endTime))
      .limit(5),
  ]);

  if (!riwayat || !packageData) notFound();

  const jawabanSiswa = riwayat.jawabanSiswa ?? {};
  const maxScores: Record<QuestionCategory, number> = { TWK: 0, TIU: 0, TKP: 0 };
  const questionTotals: Record<QuestionCategory, number> = { TWK: 0, TIU: 0, TKP: 0 };
  const answeredTotals: Record<QuestionCategory, number> = { TWK: 0, TIU: 0, TKP: 0 };
  const optimalTotals: Record<QuestionCategory, number> = { TWK: 0, TIU: 0, TKP: 0 };
  const incorrectTotals: Record<QuestionCategory, number> = { TWK: 0, TIU: 0, TKP: 0 };
  const unansweredTotals: Record<QuestionCategory, number> = { TWK: 0, TIU: 0, TKP: 0 };

  let matchedAnswerCount = 0;

  for (const question of packageQuestions) {
    const category = question.kategori;
    questionTotals[category] += 1;

    const parsedChoices = ChoicesSchema.safeParse(question.pilihan);
    const choices = parsedChoices.success ? parsedChoices.data : [];
    const maxPoint = choices.reduce((max, choice) => Math.max(max, choice.poin), 0);
    maxScores[category] += maxPoint;

    const userAnswer = jawabanSiswa[String(question.id)] ?? null;
    if (userAnswer) {
      matchedAnswerCount += 1;
      answeredTotals[category] += 1;
      const picked = choices.find((choice) => choice.opsi === userAnswer);
      const pickedPoint = picked?.poin ?? 0;
      if (pickedPoint >= maxPoint && maxPoint > 0) {
        optimalTotals[category] += 1;
      } else {
        incorrectTotals[category] += 1;
      }
    } else {
      unansweredTotals[category] += 1;
    }
  }

  const hasMappedAnswers =
    Object.keys(jawabanSiswa).length === 0 || matchedAnswerCount > 0;
  const totalAnswered =
    answeredTotals.TWK + answeredTotals.TIU + answeredTotals.TKP;

  const scoreByCategory: Record<QuestionCategory, number> = {
    TWK: riwayat.skorTwk,
    TIU: riwayat.skorTiu,
    TKP: riwayat.skorTkp,
  };

  const subtestStats: SubtestStat[] = (["TWK", "TIU", "TKP"] as const).map((code) => {
    const detail = SKD_SUBTEST_DETAILS[code];
    const skor = scoreByCategory[code];
    const status = skor >= detail.passingGrade;
    return {
      code,
      title: detail.title,
      skor,
      passingGrade: detail.passingGrade,
      maksimal: maxScores[code],
      status,
      gap: skor - detail.passingGrade,
      topics: detail.topics,
      totalQuestions: questionTotals[code],
      answered: answeredTotals[code],
      optimalCount: optimalTotals[code],
      incorrect: incorrectTotals[code],
      unanswered: unansweredTotals[code],
    };
  });

  const maxTotalScore = maxScores.TWK + maxScores.TIU + maxScores.TKP;
  const totalPct = calcScorePercent(riwayat.totalSkor, maxTotalScore);
  const passedSubtests = subtestStats.filter((item) => item.status).length;
  const belowTargetNames = subtestStats
    .filter((item) => !item.status)
    .map((item) => item.code);

  const durationLabel = formatAttemptDuration(riwayat.startTime, riwayat.endTime);
  const formattedEndDate = formatRiwayatDate(riwayat.endTime, "long");

  const insightMessage = riwayat.isLolos
    ? "Seluruh subtes sudah melampaui target nilai latihan. Pertahankan konsistensi dan evaluasi soal yang masih ragu."
    : passedSubtests > 0
      ? `${passedSubtests} dari 3 subtes sudah memenuhi target. Fokuskan perbaikan pada ${belowTargetNames.join(" dan ")}.`
      : "Belum ada subtes yang mencapai target latihan. Buka pembahasan soal untuk mengevaluasi materi yang perlu diperkuat.";

  const pembahasanHref = `/dashboard/${volumeId}/pembahasan?historyId=${riwayat.id}`;

  return (
    <div className="min-h-full bg-[#F4F9FD]">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        {/* ── TOP BREADCRUMB ── */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb hasil analisis" className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Link
              href="/dashboard/riwayat"
              className="inline-flex items-center gap-1.5 text-slate-500 transition-colors hover:text-[#1270A0]"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Riwayat Tryout
            </Link>
            <span aria-hidden="true" className="text-slate-300">/</span>
            <span className="font-semibold text-slate-700">Hasil Analisis</span>
          </nav>

          <Badge
            variant="outline"
            className="h-7 rounded-lg border-sky-100 bg-white px-2.5 font-mono text-[11px] font-medium tracking-wider text-slate-500"
          >
            ID #{riwayat.id.slice(0, 8).toUpperCase()}
          </Badge>
        </div>

        {/* ── EXECUTIVE SUMMARY CARD ── */}
        <Card className="relative overflow-hidden rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
          <div
            aria-hidden="true"
            className={`h-1.5 w-full ${riwayat.isLolos ? "bg-teal-500" : "bg-amber-400"}`}
          />
          <CardContent className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.35fr_0.95fr] lg:items-center">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                    riwayat.isLolos
                      ? "border-teal-200 bg-teal-50 text-teal-700"
                      : "border-amber-200 bg-amber-50 text-amber-800"
                  }`}
                >
                  {riwayat.isLolos ? (
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="size-3.5" aria-hidden="true" />
                  )}
                  {riwayat.isLolos ? "Target Latihan Tercapai" : "Belum Memenuhi Target"}
                </span>
                <span className="text-xs font-semibold text-slate-400">·</span>
                <span className="text-xs font-semibold text-[#1270A0]">
                  {packageData.title}
                </span>
              </div>

              <div>
                <h1 className="text-lg font-semibold tracking-[-0.015em] text-slate-800 sm:text-xl">
                  Hasil Analisis Ujian
                </h1>
                <p className="mt-1.5 max-w-xl text-sm leading-6 text-slate-500">
                  {insightMessage}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-sky-100 bg-[#F7FBFE] px-3 py-1.5 font-medium">
                  <Calendar className="size-3.5 text-[#269DD8]" aria-hidden="true" />
                  <time dateTime={riwayat.endTime.toISOString()}>{formattedEndDate}</time>
                </span>
                {durationLabel ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-sky-100 bg-[#F7FBFE] px-3 py-1.5 font-medium">
                    <Clock3 className="size-3.5 text-[#269DD8]" aria-hidden="true" />
                    Durasi {durationLabel}
                  </span>
                ) : null}
                {hasMappedAnswers && packageQuestions.length > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-sky-100 bg-[#F7FBFE] px-3 py-1.5 font-medium">
                    <FileCheck2 className="size-3.5 text-[#269DD8]" aria-hidden="true" />
                    {totalAnswered} / {packageQuestions.length} terjawab
                  </span>
                ) : null}
              </div>
            </div>

            {/* Right score panel */}
            <div className="min-w-0 rounded-2xl border border-sky-100 bg-[#F7FBFE] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Skor SKD
                </span>
                <span className="shrink-0 whitespace-nowrap rounded-full border border-sky-100 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                  {passedSubtests}/3 subtes lulus
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-bold tracking-tight tabular-nums text-slate-800 sm:text-5xl">
                  {riwayat.totalSkor}
                </span>
                <span className="font-mono text-sm font-semibold text-slate-400">
                  / {maxTotalScore}
                </span>
              </div>

              <div className="mt-3 space-y-1.5">
                <div className="h-2 w-full overflow-hidden rounded-full bg-sky-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      riwayat.isLolos ? "bg-teal-500" : "bg-[#269DD8]"
                    }`}
                    style={{ width: `${totalPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Capaian {totalPct}% dari skor maksimal</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-sky-100 pt-3.5">
                {subtestStats.map((sub) => (
                  <div
                    key={sub.code}
                    className="rounded-xl border border-sky-100 bg-white px-2.5 py-2 text-center"
                  >
                    <span className="block text-[10px] font-bold tracking-wide text-slate-500">
                      {sub.code}
                    </span>
                    <span
                      className={`mt-0.5 block font-mono text-sm font-bold tabular-nums ${
                        sub.status ? "text-teal-700" : "text-rose-600"
                      }`}
                    >
                      {sub.skor}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── ANALISIS PER SUBTES (3 KARTU SEJAJAR) ── */}
        <section aria-labelledby="subtest-analysis-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h2
              id="subtest-analysis-heading"
              className="text-sm font-bold tracking-tight text-slate-800 sm:text-base"
            >
              Analisis Capaian Subtes
            </h2>
            <span className="text-xs text-slate-500">
              Garis penanda menunjukkan batas target latihan per subtes
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {subtestStats.map((item) => {
              const barPct = calcScorePercent(item.skor, item.maksimal);
              const pgPct = calcScorePercent(item.passingGrade, item.maksimal);
              const gapText = item.status
                ? `+${item.gap} poin di atas target`
                : `Kurang ${Math.abs(item.gap)} poin dari target`;

              return (
                <Card
                  key={item.code}
                  className="flex h-full min-w-0 flex-col gap-0 rounded-2xl border border-sky-100 bg-white p-5 shadow-[0_10px_28px_-22px_rgba(18,112,160,0.2)] ring-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="shrink-0 rounded-lg bg-[#269DD8]/10 px-2.5 py-1 text-xs font-bold tracking-wide text-[#1270A0]">
                      {item.code}
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.status
                          ? "border-teal-200 bg-teal-50 text-teal-700"
                          : "border-rose-200 bg-rose-50 text-rose-700"
                      }`}
                    >
                      {item.status ? "Memenuhi" : "Belum Target"}
                    </span>
                  </div>

                  <p className="mt-3 text-sm font-bold leading-snug text-slate-800 lg:min-h-10">
                    {item.title}
                  </p>

                  <div className="mt-2.5 flex items-baseline gap-1.5">
                    <span
                      className={`font-mono text-3xl font-bold tracking-tight tabular-nums ${
                        item.status ? "text-teal-700" : "text-slate-800"
                      }`}
                    >
                      {item.skor}
                    </span>
                    <span className="font-mono text-xs font-medium text-slate-400">
                      / {item.maksimal}
                    </span>
                  </div>

                  {/* High-contrast progress bar with target pin */}
                  <div className="mt-3.5 space-y-1.5">
                    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          item.status ? "bg-teal-500" : "bg-rose-400"
                        }`}
                        style={{ width: `${barPct}%` }}
                      />
                      <div
                        title={`Target ${item.passingGrade}`}
                        aria-hidden="true"
                        className="absolute inset-y-0 w-0.5 bg-slate-700/80"
                        style={{ left: `${pgPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
                      <span className="whitespace-nowrap">Capaian {barPct}%</span>
                      <span className="whitespace-nowrap font-mono font-semibold text-slate-700">
                        Target ≥ {item.passingGrade}
                      </span>
                    </div>
                    <p
                      className={`text-[11px] font-semibold ${
                        item.status ? "text-teal-700" : "text-rose-600"
                      }`}
                    >
                      {gapText}
                    </p>
                  </div>

                  {/* Per-question mini breakdown + topic footer aligned across cards */}
                  <div className="mt-auto space-y-3.5 pt-4">
                    {hasMappedAnswers && item.totalQuestions > 0 ? (
                      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-sky-100 bg-[#F7FBFE] p-2.5 text-center">
                        <div>
                          <span className="block text-[10px] font-medium text-slate-500">
                            {item.code === "TKP" ? "Poin 5" : "Benar"}
                          </span>
                          <span
                            className={`font-mono text-xs font-bold tabular-nums ${
                              item.optimalCount > 0 ? "text-teal-700" : "text-slate-600"
                            }`}
                          >
                            {item.optimalCount}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-medium text-slate-500">
                            {item.code === "TKP" ? "Poin 1–4" : "Salah"}
                          </span>
                          <span
                            className={`font-mono text-xs font-bold tabular-nums ${
                              item.incorrect > 0
                                ? item.code === "TKP"
                                  ? "text-amber-700"
                                  : "text-rose-600"
                                : "text-slate-600"
                            }`}
                          >
                            {item.incorrect}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-medium text-slate-500">
                            Kosong
                          </span>
                          <span className="font-mono text-xs font-bold tabular-nums text-slate-600">
                            {item.unanswered}
                          </span>
                        </div>
                      </div>
                    ) : null}

                    <p className="border-t border-sky-100 pt-3 text-[11px] leading-relaxed text-slate-500 lg:min-h-[4.25rem]">
                      {item.topics}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* ── RIWAYAT PERCOBAAN PAKET INI (JIKA > 1) ── */}
        {recentAttempts.length > 1 ? (
          <Card className="gap-3 rounded-2xl border border-sky-100 bg-white p-5 shadow-[0_10px_28px_-22px_rgba(18,112,160,0.2)] ring-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <History className="size-4 text-[#269DD8]" aria-hidden="true" />
                <h2 className="text-sm font-bold text-slate-800">
                  Percobaan Terakhir pada {packageData.title}
                </h2>
              </div>
              <span className="text-xs text-slate-500">Pilih sesi untuk membandingkan skor</span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {recentAttempts.map((attempt) => {
                const isCurrent = attempt.id === riwayat.id;
                return (
                  <Link
                    key={attempt.id}
                    href={`/dashboard/${volumeId}/hasil?historyId=${attempt.id}`}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`flex flex-col justify-between rounded-xl border p-3 transition-colors ${
                      isCurrent
                        ? "border-[#269DD8] bg-[#269DD8]/8"
                        : "border-sky-100 bg-[#F7FBFE] hover:border-sky-200 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-base font-bold tabular-nums text-slate-800">
                        {attempt.totalSkor}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          attempt.isLolos
                            ? "bg-teal-50 text-teal-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {attempt.isLolos ? "Target Tercapai" : "Belum"}
                      </span>
                    </div>
                    <span className="mt-1.5 text-[11px] text-slate-500">
                      {formatRiwayatDate(attempt.endTime)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </Card>
        ) : null}

        {/* ── FOOTER & CTA BAR ── */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-5 shadow-[0_10px_28px_-22px_rgba(18,112,160,0.2)] sm:flex-row sm:items-center">
          <div className="space-y-1 text-xs text-slate-500">
            <p className="font-semibold text-slate-700">
              Acuan target latihan: TWK ≥ {SKD_TRAINING_THRESHOLDS.twk} · TIU ≥ {SKD_TRAINING_THRESHOLDS.tiu} · TKP ≥ {SKD_TRAINING_THRESHOLDS.tkp}
            </p>
            <p>
              Target ini digunakan sebagai tolok ukur latihan di ASNPedia dan bukan ambang seleksi resmi instansi.
            </p>
          </div>

          <Button
            asChild
            className="h-10 shrink-0 rounded-xl bg-[#269DD8] px-5 text-xs font-semibold text-white shadow-2xs hover:bg-[#1A8CC8] active:bg-[#1270A0] sm:text-sm"
          >
            <Link href={pembahasanHref}>
              Lihat Pembahasan Soal
              <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
