"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ChevronsDownUp,
  ChevronsUpDown,
  Info,
  LayoutGrid,
  Lightbulb,
  MinusCircle,
  Search,
  Trophy,
  XCircle,
  ZoomIn,
} from "lucide-react";
import { FilterMenu } from "@/components/dashboard/filter-menu";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { DashboardStatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { QuestionCategory, QuestionSubcategory } from "@/lib/constants/question-categories";
import { SKD_SUBTEST_DETAILS } from "@/lib/riwayat-utils";

export interface PembahasanChoice {
  opsi: string;
  teks?: string;
  poin: number;
  imageUrl?: string | null;
  imageAlt?: string | null;
}

export type QuestionReviewStatus = "benar" | "parsial" | "salah" | "kosong";

export interface PembahasanQuestion {
  id: number;
  nomor: number;
  subTest: QuestionCategory;
  subkategori: QuestionSubcategory | null;
  pertanyaan: string;
  imageUrl: string | null;
  imageAlt: string | null;
  pembahasan: string;
  pilihan: PembahasanChoice[];
  jawabanBenar: string;
  maxPoin: number;
  jawabanUser: string | null;
  userPoin: number | null;
  status: QuestionReviewStatus;
}

interface PembahasanClientProps {
  packageId: number;
  packageTitle: string;
  historyId: string;
  totalSkor: number;
  skorTwk: number;
  skorTiu: number;
  skorTkp: number;
  questions: PembahasanQuestion[];
  isUnmappedLegacyAnswers: boolean;
}

type SubtestFilter = "ALL" | QuestionCategory;
type StatusFilter = "ALL" | "benar" | "perlu_tinjau" | "kosong";

function DiagramImage({
  src,
  alt,
  variant,
}: {
  src: string;
  alt: string;
  variant: "stimulus" | "option";
}) {
  const [loaded, setLoaded] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setPreviewOpen(true)}
        aria-label={`Perbesar ${alt}`}
        className={`group/img relative flex items-center justify-center overflow-hidden rounded-xl border border-sky-100 bg-white transition-all hover:border-[#269DD8]/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#269DD8] ${
          variant === "stimulus"
            ? "w-full max-w-2xl p-2.5 sm:p-3"
            : "h-28 w-full p-2"
        }`}
      >
        {!loaded ? (
          <span
            aria-hidden="true"
            className={`block w-full animate-pulse rounded-lg bg-sky-50 ${
              variant === "stimulus" ? "h-40" : "h-24"
            }`}
          />
        ) : null}
        <Image
          src={src}
          alt={alt}
          width={variant === "stimulus" ? 960 : 240}
          height={variant === "stimulus" ? 480 : 240}
          unoptimized
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          className={`object-contain transition-opacity duration-200 ${
            loaded ? "opacity-100" : "absolute opacity-0"
          } ${
            variant === "stimulus"
              ? "mx-auto h-auto max-h-[340px] w-auto max-w-full"
              : "h-full w-full"
          }`}
        />
        <span className="pointer-events-none absolute right-2 top-2 inline-flex size-6 items-center justify-center rounded-md border border-sky-100 bg-white/90 text-[#1270A0] opacity-80 shadow-2xs transition-opacity group-hover/img:opacity-100">
          <ZoomIn className="size-3.5" aria-hidden="true" />
        </span>
      </button>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-3xl rounded-2xl border-sky-100 p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-slate-800">
                Pratinjau Gambar
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                {alt}
              </DialogDescription>
            </DialogHeader>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setPreviewOpen(false)}
              className="h-8 rounded-lg px-2.5 text-xs font-semibold text-slate-500 hover:bg-sky-50 hover:text-slate-800"
            >
              Tutup
            </Button>
          </div>
          <div className="flex max-h-[75dvh] items-center justify-center overflow-auto rounded-xl border border-sky-100 bg-[#F7FBFE] p-3">
            <Image
              src={src}
              alt={alt}
              width={1200}
              height={800}
              unoptimized
              className="h-auto max-h-[68dvh] w-auto max-w-full object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function StatusBadge({ soal }: { soal: PembahasanQuestion }) {
  if (soal.status === "benar") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
        {soal.subTest === "TKP" ? `Optimal +${soal.userPoin}` : `Benar +${soal.userPoin}`}
      </span>
    );
  }
  if (soal.status === "parsial") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
        Poin +{soal.userPoin}/{soal.maxPoin}
      </span>
    );
  }
  if (soal.status === "salah") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
        Salah +{soal.userPoin ?? 0}
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
      Kosong
    </span>
  );
}

function StatusIcon({ status }: { status: QuestionReviewStatus }) {
  if (status === "benar") {
    return <CheckCircle2 className="size-4 shrink-0 text-teal-600" aria-hidden="true" />;
  }
  if (status === "parsial") {
    return <AlertCircle className="size-4 shrink-0 text-amber-500" aria-hidden="true" />;
  }
  if (status === "salah") {
    return <XCircle className="size-4 shrink-0 text-rose-600" aria-hidden="true" />;
  }
  return <MinusCircle className="size-4 shrink-0 text-slate-400" aria-hidden="true" />;
}

function getNavChipTone(status: QuestionReviewStatus, isOpen: boolean): string {
  const ring = isOpen ? "ring-2 ring-[#269DD8] ring-offset-1" : "";
  if (status === "benar") {
    return `border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100 ${ring}`;
  }
  if (status === "parsial") {
    return `border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 ${ring}`;
  }
  if (status === "salah") {
    return `border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 ${ring}`;
  }
  return `border-sky-100 bg-[#F7FBFE] text-slate-600 hover:border-sky-200 hover:bg-sky-50 ${ring}`;
}

export function PembahasanClient({
  packageId,
  packageTitle,
  historyId,
  totalSkor,
  skorTwk,
  skorTiu,
  skorTkp,
  questions,
  isUnmappedLegacyAnswers,
}: PembahasanClientProps) {
  const [subtestFilter, setSubtestFilter] = useState<SubtestFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [query, setQuery] = useState("");
  const [openQuestionIds, setOpenQuestionIds] = useState<string[]>(() =>
    questions[0] ? [String(questions[0].id)] : [],
  );
  const [showNumberMap, setShowNumberMap] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 420);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const summary = useMemo(() => {
    let benar = 0;
    let perluTinjau = 0;
    let kosong = 0;
    const bySubtest: Record<QuestionCategory, number> = { TWK: 0, TIU: 0, TKP: 0 };

    for (const q of questions) {
      bySubtest[q.subTest] += 1;
      if (q.status === "benar") benar += 1;
      else if (q.status === "kosong") kosong += 1;
      else perluTinjau += 1;
    }

    return { benar, perluTinjau, kosong, bySubtest };
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    const q = deferredQuery.trim().toLocaleLowerCase("id-ID");

    return questions.filter((item) => {
      if (subtestFilter !== "ALL" && item.subTest !== subtestFilter) return false;
      if (statusFilter === "benar" && item.status !== "benar") return false;
      if (statusFilter === "perlu_tinjau" && item.status !== "salah" && item.status !== "parsial") {
        return false;
      }
      if (statusFilter === "kosong" && item.status !== "kosong") return false;

      if (q) {
        const matchesNum = String(item.nomor) === q || `soal ${item.nomor}`.includes(q);
        const matchesSubcat = (item.subkategori ?? "").toLocaleLowerCase("id-ID").includes(q);
        const matchesText = item.pertanyaan.toLocaleLowerCase("id-ID").includes(q);
        if (!matchesNum && !matchesSubcat && !matchesText) return false;
      }
      return true;
    });
  }, [deferredQuery, questions, statusFilter, subtestFilter]);

  const groupedSections = useMemo(() => {
    const order: QuestionCategory[] = ["TWK", "TIU", "TKP"];
    return order
      .map((code) => ({
        sub: code,
        detail: SKD_SUBTEST_DETAILS[code],
        items: filteredQuestions.filter((item) => item.subTest === code),
      }))
      .filter((section) => section.items.length > 0);
  }, [filteredQuestions]);

  const visibleIds = useMemo(
    () => filteredQuestions.map((item) => String(item.id)),
    [filteredQuestions],
  );
  const openSet = useMemo(() => new Set(openQuestionIds), [openQuestionIds]);
  const allVisibleOpen =
    visibleIds.length > 0 && visibleIds.every((id) => openSet.has(id));

  const toggleAllVisible = () => {
    if (allVisibleOpen) {
      setOpenQuestionIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setOpenQuestionIds((prev) => [...new Set([...prev, ...visibleIds])]);
    }
  };

  const jumpToQuestion = (question: PembahasanQuestion) => {
    const idStr = String(question.id);
    if (subtestFilter !== "ALL" && subtestFilter !== question.subTest) {
      setSubtestFilter("ALL");
    }
    if (statusFilter !== "ALL") {
      setStatusFilter("ALL");
    }
    if (query.trim() !== "") {
      setQuery("");
    }
    setOpenQuestionIds((prev) => (prev.includes(idStr) ? prev : [...prev, idStr]));
    setShowNumberMap(false);

    requestAnimationFrame(() => {
      const target = document.getElementById(`question-${question.id}`);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const resetFilters = () => {
    setSubtestFilter("ALL");
    setStatusFilter("ALL");
    setQuery("");
  };

  const hasilHref = `/dashboard/${packageId}/hasil?historyId=${historyId}`;

  return (
    <div className="min-h-full bg-[#F4F9FD]">
      <div className="mx-auto flex w-full max-w-5xl min-w-0 flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        {/* ── BREADCRUMB ── */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb pembahasan" className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <Link
              href="/dashboard/riwayat"
              className="inline-flex items-center gap-1.5 text-slate-500 transition-colors hover:text-[#1270A0]"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Riwayat
            </Link>
            <span aria-hidden="true" className="text-slate-300">/</span>
            <Link
              href={hasilHref}
              className="text-slate-500 transition-colors hover:text-[#1270A0]"
            >
              Hasil Analisis
            </Link>
            <span aria-hidden="true" className="text-slate-300">/</span>
            <span className="font-semibold text-slate-700">Pembahasan</span>
          </nav>

          <Badge
            variant="outline"
            className="h-7 rounded-lg border-sky-100 bg-white px-2.5 font-mono text-[11px] font-medium text-slate-500"
          >
            Skor {totalSkor}
          </Badge>
        </div>

        {/* ── PAGE HEADER ── */}
        <header>
          <h1 className="text-lg font-semibold tracking-[-0.015em] text-slate-800 sm:text-xl">
            Pembahasan Soal
            <span className="ml-2 text-sm font-medium text-slate-400 sm:text-base">
              · {packageTitle}
            </span>
          </h1>
        </header>

        {/* ── STAT CARDS ── */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Ringkasan jawaban">
          <DashboardStatCard
            label="Benar / Poin Penuh"
            value={summary.benar}
            hint="TWK/TIU tepat & TKP +5"
            icon={CheckCircle2}
            tone="teal"
          />
          <DashboardStatCard
            label="Salah / Parsial"
            value={summary.perluTinjau}
            hint="Perlu ditinjau ulang"
            icon={AlertCircle}
            tone={summary.perluTinjau > 0 ? "amber" : "default"}
          />
          <DashboardStatCard
            label="Tidak Dijawab"
            value={summary.kosong}
            hint="Belum diisi saat ujian"
            icon={MinusCircle}
          />
          <DashboardStatCard
            label="Skor Total"
            value={totalSkor}
            hint={`TWK ${skorTwk} · TIU ${skorTiu} · TKP ${skorTkp}`}
            icon={Trophy}
          />
        </section>

        {/* ── NOTICE IF HISTORICAL ANSWERS WERE UNMAPPED AFTER QUESTION UPDATE ── */}
        {isUnmappedLegacyAnswers ? (
          <div
            role="status"
            className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-white p-4 text-xs leading-5 text-slate-600 shadow-[0_10px_28px_-22px_rgba(18,112,160,0.2)] sm:text-sm"
          >
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#269DD8]/10 text-[#1270A0]">
              <Info className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold text-slate-800">
                Rincian pilihan jawaban sesi lama tidak lagi terpetakan
              </p>
              <p className="mt-0.5 text-slate-500">
                Bank soal pada paket ini diperbarui setelah sesi ini diselesaikan, sehingga status per nomor ditampilkan kosong. Skor ringkasan ({totalSkor}) tetap akurat dan seluruh pembahasan terbaru tetap dapat dipelajari di bawah.
              </p>
            </div>
          </div>
        ) : null}

        {/* ── FILTER, SEARCH & NAVIGATOR TOOLBAR ── */}
        <div className="min-w-0 space-y-3 rounded-2xl border border-sky-100 bg-white p-3.5 shadow-[0_10px_28px_-22px_rgba(18,112,160,0.2)] sm:p-4">
          <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
            {/* Subtest segmented tabs + status */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex w-fit max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto rounded-xl border border-sky-100 bg-[#F7FBFE] p-1"
                role="group"
                aria-label="Filter subtes"
              >
                {([
                  { key: "ALL", label: `Semua (${questions.length})` },
                  { key: "TWK", label: `TWK (${summary.bySubtest.TWK})` },
                  { key: "TIU", label: `TIU (${summary.bySubtest.TIU})` },
                  { key: "TKP", label: `TKP (${summary.bySubtest.TKP})` },
                ] as const)
                  .filter((tab) => tab.key === "ALL" || summary.bySubtest[tab.key] > 0)
                  .map((tab) => {
                    const active = subtestFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setSubtestFilter(tab.key)}
                        aria-pressed={active}
                        className={`whitespace-nowrap rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                          active
                            ? "bg-white text-[#1270A0] shadow-2xs ring-1 ring-sky-100"
                            : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
              </div>

              {/* Status filter */}
              <FilterMenu
                ariaLabel="Filter status jawaban"
                value={statusFilter}
                onValueChange={(nextValue) => setStatusFilter(nextValue as StatusFilter)}
                triggerClassName="bg-[#F7FBFE]"
                options={[
                  { value: "ALL", label: "Semua Status" },
                  { value: "benar", label: `Benar / Optimal (${summary.benar})` },
                  { value: "perlu_tinjau", label: `Salah / Parsial (${summary.perluTinjau})` },
                  { value: "kosong", label: `Kosong (${summary.kosong})` },
                ]}
              />
            </div>

            {/* Search + Utilities */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[160px] flex-1 xl:w-44 xl:flex-none">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari nomor / topik..."
                  aria-label="Cari nomor soal atau topik"
                  className="h-9 rounded-xl border-sky-100 bg-[#F7FBFE] pl-8 text-xs shadow-none placeholder:text-slate-400 focus-visible:border-[#269DD8] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#269DD8]/20"
                />
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowNumberMap((prev) => !prev)}
                aria-expanded={showNumberMap}
                className={`h-9 shrink-0 rounded-xl border-sky-100 px-3 text-xs font-semibold ${
                  showNumberMap
                    ? "border-[#269DD8]/30 bg-[#269DD8]/10 text-[#1270A0]"
                    : "bg-white text-slate-700 hover:bg-sky-50"
                }`}
              >
                <LayoutGrid className="mr-1.5 size-3.5" aria-hidden="true" />
                Peta Nomor
              </Button>

              {visibleIds.length > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={toggleAllVisible}
                  className="h-9 shrink-0 rounded-xl px-2.5 text-xs font-semibold text-[#1270A0] hover:bg-[#269DD8]/10"
                >
                  {allVisibleOpen ? (
                    <>
                      <ChevronsDownUp className="mr-1.5 size-3.5" aria-hidden="true" />
                      Tutup Semua
                    </>
                  ) : (
                    <>
                      <ChevronsUpDown className="mr-1.5 size-3.5" aria-hidden="true" />
                      Buka Terlihat
                    </>
                  )}
                </Button>
              ) : null}
            </div>
          </div>

          {/* Collapsible Question Number Jump Map */}
          {showNumberMap ? (
            <div className="border-t border-sky-100 pt-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span className="font-semibold text-slate-700">
                  Klik nomor untuk langsung membuka &amp; melompat ke soal
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-teal-500" /> Benar
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-amber-400" /> Parsial
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-rose-500" /> Salah
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-slate-300" /> Kosong
                  </span>
                </div>
              </div>
              <div className="grid max-h-40 grid-cols-8 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-12 md:grid-cols-[repeat(15,minmax(0,1fr))]">
                {questions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToQuestion(item)}
                    className={`h-7 rounded-lg border font-mono text-[11px] font-bold transition-colors ${getNavChipTone(
                      item.status,
                      openSet.has(String(item.id)),
                    )}`}
                  >
                    {item.nomor}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* ── EMPTY FILTER RESULT ── */}
        {groupedSections.length === 0 ? (
          <Card className="rounded-2xl border border-sky-100 bg-white py-10 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
            <CardContent className="flex flex-col items-center justify-center p-0 px-4 text-center">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#269DD8]/10 text-[#269DD8]">
                <BookOpen className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-base font-bold text-slate-800">
                Tidak ada soal yang sesuai filter
              </p>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Coba ubah filter status atau kata kunci pencarian untuk menampilkan pembahasan soal lainnya.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="mt-4 h-9 rounded-xl border-sky-200 px-4 text-xs font-semibold text-[#1270A0] hover:bg-[#269DD8]/8"
              >
                Tampilkan semua soal
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* ── SUBTEST SECTIONS & ACCORDIONS ── */
          groupedSections.map(({ sub, detail, items }) => (
            <Card
              key={sub}
              id={`subtest-${sub}`}
              className="w-full min-w-0 scroll-mt-20 gap-0 overflow-hidden rounded-2xl border border-sky-100 bg-white py-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0"
            >
              <CardHeader className="border-b border-sky-100 bg-[#F7FBFE] px-4 py-3.5 sm:px-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-[#269DD8]/12 px-2.5 py-0.5 text-xs font-bold text-[#1270A0]">
                    {sub}
                  </span>
                  <CardTitle className="text-sm font-bold text-slate-800">
                    {detail.title}
                  </CardTitle>
                  <span className="ml-auto text-xs font-semibold text-slate-500">
                    {items.length} Soal
                  </span>
                </div>
              </CardHeader>

              <CardContent className="w-full min-w-0 p-0">
                <Accordion
                  type="multiple"
                  value={openQuestionIds}
                  onValueChange={setOpenQuestionIds}
                  className="w-full min-w-0 divide-y divide-sky-100"
                >
                  {items.map((soal) => {
                    const hasImageOptions = soal.pilihan.some((opt) => Boolean(opt.imageUrl));
                    const previewText = soal.pertanyaan.replace(/\s+/g, " ").trim().slice(0, 140);

                    return (
                      <AccordionItem
                        key={soal.id}
                        id={`question-${soal.id}`}
                        value={String(soal.id)}
                        className="w-full min-w-0 scroll-mt-20 border-none"
                      >
                        <AccordionTrigger className="min-h-14 w-full min-w-0 items-center overflow-hidden px-4 py-3 text-sm transition-colors hover:bg-[#F7FBFE] hover:no-underline data-[state=open]:bg-[#F7FBFE]/80 sm:px-5">
                          <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden pr-2 text-left sm:gap-3">
                            <StatusIcon status={soal.status} />
                            <span className="shrink-0 rounded-lg border border-sky-100 bg-[#F7FBFE] px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                              No. {soal.nomor}
                            </span>
                            <div className="min-w-0 flex-1 overflow-hidden">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-xs font-semibold text-slate-700">
                                  {soal.subkategori ?? detail.shortTitle}
                                </span>
                              </div>
                              <p className="mt-0.5 hidden truncate text-xs font-normal text-slate-500 sm:block">
                                {previewText}
                              </p>
                            </div>
                            <StatusBadge soal={soal} />
                          </div>
                        </AccordionTrigger>

                        <AccordionContent className="w-full min-w-0 space-y-5 border-t border-sky-100/70 bg-white px-4 pb-6 pt-4 sm:px-5 sm:pt-5">
                          {/* Teks pertanyaan */}
                          <p className="break-words whitespace-pre-line text-sm leading-relaxed text-slate-800 sm:text-[15px]">
                            {soal.pertanyaan}
                          </p>

                          {/* Gambar stimulus soal (compact & shimmer-safe) */}
                          {soal.imageUrl ? (
                            <DiagramImage
                              src={soal.imageUrl}
                              alt={soal.imageAlt || `Gambar soal nomor ${soal.nomor}`}
                              variant="stimulus"
                            />
                          ) : null}

                          {/* Pilihan jawaban (grid rapi untuk figural, daftar vertikal untuk teks) */}
                          {hasImageOptions ? (
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                              {soal.pilihan.map((opt) => {
                                const isBest = opt.opsi === soal.jawabanBenar;
                                const isUserChoice = opt.opsi === soal.jawabanUser;
                                const isWrongPick = isUserChoice && !isBest && opt.poin === 0;
                                const isPartialPick = isUserChoice && !isBest && opt.poin > 0;

                                return (
                                  <div
                                    key={opt.opsi}
                                    className={`flex flex-col gap-2.5 rounded-xl border p-3 transition-colors ${
                                      isBest
                                        ? "border-teal-200 bg-teal-50/70"
                                        : isWrongPick
                                          ? "border-rose-200 bg-rose-50/70"
                                          : isPartialPick
                                            ? "border-amber-200 bg-amber-50/70"
                                            : "border-sky-100 bg-[#F7FBFE]/60"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <span
                                          className={`flex size-6 items-center justify-center rounded-full text-xs font-bold ${
                                            isBest
                                              ? "bg-teal-600 text-white"
                                              : isWrongPick
                                                ? "bg-rose-600 text-white"
                                                : isPartialPick
                                                  ? "bg-amber-500 text-white"
                                                  : "bg-white text-slate-700 ring-1 ring-sky-100"
                                          }`}
                                        >
                                          {opt.opsi}
                                        </span>
                                        {isBest ? (
                                          <span className="text-[11px] font-semibold text-teal-700">
                                            Kunci
                                          </span>
                                        ) : isUserChoice ? (
                                          <span
                                            className={`text-[11px] font-semibold ${
                                              isPartialPick ? "text-amber-700" : "text-rose-700"
                                            }`}
                                          >
                                            Pilihanmu
                                          </span>
                                        ) : null}
                                      </div>

                                      <span
                                        className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                                          opt.poin === soal.maxPoin && soal.maxPoin > 0
                                            ? "bg-teal-100/80 text-teal-800"
                                            : opt.poin > 0
                                              ? "bg-amber-100/80 text-amber-800"
                                              : "bg-slate-100 text-slate-600"
                                        }`}
                                      >
                                        +{opt.poin}
                                      </span>
                                    </div>

                                    {opt.imageUrl ? (
                                      <DiagramImage
                                        src={opt.imageUrl}
                                        alt={opt.imageAlt || `Gambar pilihan ${opt.opsi}`}
                                        variant="option"
                                      />
                                    ) : null}

                                    {opt.teks ? (
                                      <p className="text-xs leading-relaxed text-slate-700">
                                        {opt.teks}
                                      </p>
                                    ) : null}
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {soal.pilihan.map((opt) => {
                                const isBest = opt.opsi === soal.jawabanBenar;
                                const isUserChoice = opt.opsi === soal.jawabanUser;
                                const isWrongPick = isUserChoice && !isBest && opt.poin === 0;
                                const isPartialPick = isUserChoice && !isBest && opt.poin > 0;

                                return (
                                  <div
                                    key={opt.opsi}
                                    className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-sm transition-colors sm:items-center ${
                                      isBest
                                        ? "border-teal-200 bg-teal-50/70 text-teal-950"
                                        : isWrongPick
                                          ? "border-rose-200 bg-rose-50/70 text-rose-950"
                                          : isPartialPick
                                            ? "border-amber-200 bg-amber-50/70 text-amber-950"
                                            : "border-sky-100 bg-[#F7FBFE]/60 text-slate-700"
                                    }`}
                                  >
                                    <span
                                      className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold sm:mt-0 ${
                                        isBest
                                          ? "bg-teal-600 text-white"
                                          : isWrongPick
                                            ? "bg-rose-600 text-white"
                                            : isPartialPick
                                              ? "bg-amber-500 text-white"
                                              : "bg-white text-slate-700 ring-1 ring-sky-100"
                                      }`}
                                    >
                                      {opt.opsi}
                                    </span>

                                    <span className="min-w-0 flex-1 break-words leading-relaxed">
                                      {opt.teks}
                                    </span>

                                    <div className="flex shrink-0 items-center gap-2">
                                      {isUserChoice && !isBest ? (
                                        <span
                                          className={`hidden rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline-flex ${
                                            isPartialPick
                                              ? "bg-amber-100 text-amber-800"
                                              : "bg-rose-100 text-rose-700"
                                          }`}
                                        >
                                          Pilihanmu
                                        </span>
                                      ) : null}
                                      {isBest ? (
                                        <span className="hidden rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold text-teal-800 sm:inline-flex">
                                          {isUserChoice ? "Pilihanmu · Kunci" : "Kunci"}
                                        </span>
                                      ) : null}

                                      <span
                                        className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                                          opt.poin === soal.maxPoin && soal.maxPoin > 0
                                            ? "bg-teal-100/80 text-teal-800"
                                            : opt.poin > 0
                                              ? "bg-amber-100/80 text-amber-800"
                                              : "bg-slate-100 text-slate-600"
                                        }`}
                                      >
                                        +{opt.poin}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Rekap jawaban & kotak pembahasan */}
                          <div className="space-y-3 border-t border-sky-100 pt-4">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-100 bg-[#F7FBFE] px-2.5 py-1 text-slate-600">
                                Jawaban kamu:
                                <strong
                                  className={
                                    soal.status === "kosong"
                                      ? "font-semibold text-slate-400"
                                      : soal.status === "benar"
                                        ? "font-bold text-teal-700"
                                        : soal.status === "parsial"
                                          ? "font-bold text-amber-700"
                                          : "font-bold text-rose-600"
                                  }
                                >
                                  {soal.jawabanUser ?? "Tidak dijawab"}
                                </strong>
                              </span>

                              <span className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200/80 bg-teal-50/70 px-2.5 py-1 text-teal-900">
                                {soal.subTest === "TKP" ? "Poin maksimal:" : "Jawaban benar:"}
                                <strong className="font-bold text-teal-700">
                                  {soal.jawabanBenar} (+{soal.maxPoin})
                                </strong>
                              </span>
                            </div>

                            <div className="rounded-xl border border-sky-100 bg-[#F7FBFE] p-4 sm:p-5">
                              <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1270A0]">
                                <Lightbulb className="size-3.5 text-[#269DD8]" aria-hidden="true" />
                                Pembahasan
                              </p>
                              <p className="break-words whitespace-pre-line text-sm leading-relaxed text-slate-700">
                                {soal.pembahasan}
                              </p>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              </CardContent>
            </Card>
          ))
        )}

        {/* ── SUBTLE BOTTOM LINKS ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs font-medium text-slate-500">
          <Link
            href={hasilHref}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#1270A0]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Kembali ke Hasil Analisis
          </Link>
          <Link
            href="/dashboard/riwayat"
            className="transition-colors hover:text-[#1270A0]"
          >
            Daftar Riwayat
          </Link>
        </div>
      </div>

      {/* ── FLOATING BACK TO TOP BUTTON ── */}
      {showBackToTop ? (
        <Button
          type="button"
          size="icon"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Kembali ke atas halaman"
          title="Kembali ke atas"
          className="fixed bottom-20 right-4 z-40 size-10 rounded-full border border-sky-200 bg-white/95 text-[#1270A0] shadow-lg backdrop-blur hover:bg-sky-50 md:bottom-5 md:right-5"
        >
          <ArrowUp className="size-4" aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}
