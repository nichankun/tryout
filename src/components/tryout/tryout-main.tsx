"use client";

/**
 * components/tryout/tryout-main.tsx
 *
 * Komponen utama area pengerjaan soal tryout.
 * Menampilkan gambar soal dan pilihan yang diunggah admin.
 */

import * as React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  ChevronLeft, ChevronRight, CheckCircle2,
  AlertCircle, LayoutGrid, BookOpen, Loader2, ZoomIn,
} from "lucide-react";

import { TEXT_CONTENT, Question, UserAnswer } from "@/types/tryout";

function ImagePreview({
  src,
  alt,
  triggerClassName,
  children,
}: {
  src: string;
  alt: string;
  triggerClassName: string;
  children: React.ReactNode;
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={`Perbesar gambar: ${alt}`}
          className={triggerClassName}
        >
          {children}
          <span className="absolute top-2 right-2 z-10 rounded-md bg-white/90 p-1 text-[#269DD8] shadow-sm">
            <ZoomIn className="size-4" aria-hidden="true" />
          </span>
        </button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="data-[side=bottom]:h-[92dvh] max-h-[92dvh] w-full gap-3 rounded-t-2xl border-sky-200 p-4 sm:p-6"
      >
        <SheetHeader className="shrink-0 px-0 pt-1">
          <SheetTitle>Pratinjau gambar</SheetTitle>
          <SheetDescription>
            Gambar diperbesar agar detailnya mudah dilihat.
          </SheetDescription>
        </SheetHeader>
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg bg-black/5">
          <Image
            src={src}
            alt={alt}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 90vw"
            className="object-contain"
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ==========================================
// PROPS
// ==========================================
interface TryoutMainProps {
  isPaused:        boolean;
  isPending:       boolean;
  questions:       Question[];
  currentQuestion: Question;
  currentIdx:      number;
  activeId:        number;
  setActiveId:     (id: number) => void;
  currentAnswer:   UserAnswer;
  answeredCount:   number;
  flaggedCount:    number;
  unansweredCount: number;
  progressPercent: number;
  onAnswer:        (key: string) => void;
  onFlag:          () => void;
  onSubmit:        () => void;
  getNavStyle:     (qId: number) => string;
  getNavLabel:     (qId: number) => string;
}

interface SubmitTryoutButtonProps {
  isPending: boolean;
  answeredCount: number;
  unansweredCount: number;
  total: number;
  onSubmit: () => void;
  className: string;
}

interface QuestionControlsProps {
  layout: "mobile" | "desktop";
  currentIdx: number;
  questions: Question[];
  currentAnswer: UserAnswer;
  setActiveId: (id: number) => void;
  onFlag: () => void;
}

function SubmitTryoutButton({
  isPending,
  answeredCount,
  unansweredCount,
  total,
  onSubmit,
  className,
}: SubmitTryoutButtonProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className={className} disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {TEXT_CONTENT.btnSubmitting}
            </>
          ) : (
            <>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              {TEXT_CONTENT.btnSubmit}
            </>
          )}
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent className="border-sky-200">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-slate-800">
            {TEXT_CONTENT.alertTitle}
          </AlertDialogTitle>
          <AlertDialogDescription>
            Kamu baru menjawab{" "}
            <strong className="font-semibold text-foreground">
              {answeredCount} dari {total} soal
            </strong>
            .
            {unansweredCount > 0 &&
              ` Masih ada ${unansweredCount} soal yang belum dijawab.`}{" "}
            Tindakan ini bersifat final, seluruh jawaban akan dikunci dan dinilai
            permanen oleh server.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isPending}
            className="border-sky-200 text-[#1270A0] hover:bg-sky-50"
          >
            {TEXT_CONTENT.alertCancel}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onSubmit}
            disabled={isPending}
            className="bg-[#269DD8] text-white hover:bg-[#1A8CC8]"
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : TEXT_CONTENT.alertConfirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function QuestionControls({
  layout,
  currentIdx,
  questions,
  currentAnswer,
  setActiveId,
  onFlag,
}: QuestionControlsProps) {
  const isMobile = layout === "mobile";
  const isFlagged = currentAnswer?.status === "flagged";
  const flagLabel = isFlagged ? TEXT_CONTENT.actionUnflag : TEXT_CONTENT.actionFlag;

  return (
    <div className={isMobile ? "grid grid-cols-3 gap-2" : "flex items-center justify-between gap-3"}>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          if (currentIdx > 0) setActiveId(questions[currentIdx - 1].id);
        }}
        disabled={currentIdx === 0}
        className={isMobile
          ? "h-10 w-full border-sky-200 px-2 text-[#1270A0] hover:bg-sky-50 hover:text-[#1270A0]"
          : "border-sky-200 text-[#1270A0] hover:bg-sky-50 hover:text-[#1270A0]"}
      >
        <ChevronLeft className="mr-1 h-4 w-4" />
        {isMobile ? "Sebelum" : TEXT_CONTENT.actionPrev}
      </Button>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant={isFlagged ? "default" : "outline"}
            aria-label={flagLabel}
            className={`${isMobile ? "h-10 w-full px-2" : ""} ${
              isFlagged
                ? "border-red-600 bg-red-600 text-white hover:bg-red-700"
                : "border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
            }`}
            onClick={onFlag}
          >
            <AlertCircle className={`${isMobile ? "mr-1" : "mr-1.5"} h-4 w-4`} />
            <span className={isMobile ? "text-xs" : undefined}>
              {isMobile ? (isFlagged ? "Batal" : "Ragu") : flagLabel}
            </span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{TEXT_CONTENT.flagTooltip}</p>
        </TooltipContent>
      </Tooltip>

      <Button
        type="button"
        onClick={() => {
          if (currentIdx < questions.length - 1)
            setActiveId(questions[currentIdx + 1].id);
        }}
        disabled={currentIdx === questions.length - 1}
        className={isMobile
          ? "h-10 w-full bg-[#269DD8] px-2 text-white hover:bg-[#1A8CC8]"
          : "bg-[#269DD8] text-white hover:bg-[#1A8CC8]"}
      >
        {isMobile ? "Lanjut" : TEXT_CONTENT.actionNext}
        <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </div>
  );
}

// ==========================================
// KOMPONEN UTAMA
// ==========================================
export const TryoutMain = React.memo((props: TryoutMainProps) => {
  const {
    isPaused, isPending, questions, currentQuestion, currentIdx, activeId,
    setActiveId, currentAnswer, answeredCount, flaggedCount,
    unansweredCount, progressPercent, onAnswer, onFlag, onSubmit, getNavStyle, getNavLabel,
  } = props;

  const questionCardRef = React.useRef<HTMLDivElement>(null);
  const goToQuestion = React.useCallback((questionId: number) => {
    setActiveId(questionId);
    requestAnimationFrame(() => {
      questionCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [setActiveId]);

  return (
    <main
      className={`container mx-auto flex-1 px-3 py-4 pb-[calc(5rem+env(safe-area-inset-bottom))] md:px-6 md:py-8 md:pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-8 transition-opacity duration-300 ${
        isPaused
          ? "pointer-events-none select-none opacity-30 blur-sm"
          : "opacity-100"
      }`}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">

        {/* ── AREA KIRI: KONTEN PERTANYAAN ── */}
        <div className="space-y-4 lg:col-span-8">

          {/* Progress bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{TEXT_CONTENT.progressLabel}</span>
              <span>
                {answeredCount} dari {questions.length} soal terjawab ({progressPercent}%)
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-sky-100">
              <div
                className="h-full rounded-full bg-[#269DD8] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <SheetContent
            side="bottom"
            showCloseButton={false}
            className="h-[82dvh] max-h-[82dvh] gap-0 rounded-t-2xl border-sky-200 p-0 lg:hidden"
          >
            <SheetHeader className="shrink-0 border-b border-sky-100 pr-4">
              <SheetTitle className="text-base font-semibold text-slate-800">Navigasi soal</SheetTitle>
              <SheetDescription>
                {answeredCount} terjawab · {flaggedCount} ragu-ragu · {unansweredCount} belum dijawab
              </SheetDescription>
            </SheetHeader>
            <ScrollArea className="min-h-0 flex-1 px-4 py-4">
              <div className="grid grid-cols-5 gap-2 pb-2 sm:grid-cols-7">
                {questions.map((question, idx) => {
                  return (
                    <SheetClose asChild key={question.id}>
                      <button
                        type="button"
                        aria-label={`Soal ${idx + 1}, ${getNavLabel(question.id)}`}
                        aria-current={question.id === activeId ? "step" : undefined}
                        onClick={() => goToQuestion(question.id)}
                        className={`h-11 w-full rounded-lg font-mono text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#269DD8] ${getNavStyle(question.id)}`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </button>
                    </SheetClose>
                  );
                })}
              </div>
            </ScrollArea>
            <div className="flex shrink-0 flex-wrap gap-x-4 gap-y-2 border-t border-sky-100 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded bg-[#269DD8]" />Sedang dibuka</span>
              <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded bg-green-600" />Terjawab</span>
              <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded bg-red-600" />Ragu-ragu</span>
              <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded border border-sky-100 bg-white" />Belum</span>
              <SheetClose asChild>
                <Button type="button" variant="outline" className="ml-auto h-9 rounded-lg px-3 text-xs">
                  Tutup navigasi
                </Button>
              </SheetClose>
            </div>
          </SheetContent>
          {/* Card soal */}
          <Card ref={questionCardRef} className="scroll-mt-16 overflow-hidden border-sky-100 bg-card shadow-sm lg:scroll-mt-24">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-sky-100 bg-[#F4F9FD] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#269DD8]" aria-hidden />
                <span className="text-sm font-bold text-[#1270A0]">
                  {TEXT_CONTENT.questionNumberLabel} {currentIdx + 1}
                </span>
              </div>
              <span className="max-w-[58%] rounded-full border border-sky-200 bg-white px-2.5 py-0.5 text-right text-[10px] font-bold text-[#1270A0] sm:max-w-none sm:whitespace-nowrap sm:text-[11px]">
                {currentQuestion?.kategori} · {currentQuestion?.subkategori ?? "Subkategori belum ditentukan"}
              </span>
            </CardHeader>

            <CardContent className="space-y-5 p-4 pb-[calc(3.75rem+env(safe-area-inset-bottom))] sm:p-6 sm:pb-[calc(3.75rem+env(safe-area-inset-bottom))] md:p-8 md:pb-[calc(3.75rem+env(safe-area-inset-bottom))] lg:pb-8">
              {/* Teks Pertanyaan */}
              <p className="select-none whitespace-pre-line text-[15px] leading-6 text-foreground sm:leading-relaxed">
                {currentQuestion?.pertanyaan}
              </p>

              {currentQuestion.imageUrl && (
                <ImagePreview
                  src={currentQuestion.imageUrl}
                  alt={currentQuestion.imageAlt || "Gambar soal"}
                  triggerClassName="relative flex w-full max-w-lg items-center justify-center overflow-hidden rounded-xl border border-border bg-white p-1.5 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#269DD8] sm:p-2"
                >
                  <Image
                    src={currentQuestion.imageUrl}
                    alt={currentQuestion.imageAlt || "Gambar soal"}
                    width={1200}
                    height={800}
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 512px"
                    className="h-auto max-h-56 w-auto max-w-full object-contain"
                  />
                </ImagePreview>
              )}

              {currentQuestion.legacyImageMissing && (
                <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100">
                  Gambar soal ini belum diperbarui. Hubungi pengelola paket sebelum melanjutkan.
                </div>
              )}

              {/* ── PILIHAN GANDA ── */}
              <RadioGroup
                value={currentAnswer?.selectedKey ?? ""}
                onValueChange={onAnswer}
                className="space-y-2.5"
              >
                {currentQuestion?.pilihan.map((opt) => {
                  const isSelected = currentAnswer?.selectedKey === opt.opsi;

                  const hasImageOption = Boolean(opt.imageUrl);

                  return (
                    <div
                      key={opt.opsi}
                      className={`flex items-center gap-3 rounded-xl border p-3 transition-colors sm:gap-4 sm:p-3.5 ${
                        isSelected
                          ? "border-[#269DD8] bg-[#269DD8]/[0.07]"
                          : "border-border hover:border-sky-200 hover:bg-[#F7FBFE]"
                      }`}
                    >
                      <RadioGroupItem
                        value={opt.opsi}
                        id={`opt-${opt.opsi}`}
                        className="shrink-0 data-checked:border-[#269DD8] data-checked:bg-[#269DD8] focus-visible:border-[#269DD8] focus-visible:ring-[#269DD8]/30"
                      />
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Label
                          htmlFor={`opt-${opt.opsi}`}
                          className="flex min-h-9 min-w-0 flex-1 cursor-pointer items-center"
                        >
                          <span
                            className={`text-[15px] leading-6 sm:leading-relaxed ${
                              isSelected ? "font-semibold text-[#1270A0]" : "text-foreground"
                            }`}
                          >
                            {opt.opsi}. {opt.teks}
                          </span>
                        </Label>

                        {/* Gambar opsi yang diunggah admin */}
                        {hasImageOption && (
                          <ImagePreview
                            src={opt.imageUrl!}
                            alt={opt.imageAlt || `Gambar pilihan ${opt.opsi}`}
                            triggerClassName="relative size-24 shrink-0 overflow-hidden rounded-lg border border-border bg-white p-1 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#269DD8] sm:size-28"
                          >
                            <Image
                              src={opt.imageUrl!}
                              alt={opt.imageAlt || `Gambar pilihan ${opt.opsi}`}
                              fill
                              unoptimized
                              sizes="112px"
                              className="object-contain p-1.5"
                            />
                          </ImagePreview>
                        )}
                        {/* 👆 ------------------------------------------ 👆 */}
                      </div>
                    </div>
                  );
                })}
              </RadioGroup>
            </CardContent>

            <CardFooter className="hidden border-t border-sky-100 bg-[#F7FBFE] p-3 lg:flex lg:flex-wrap lg:justify-between lg:gap-3 lg:px-5 lg:py-3">
              <QuestionControls
                layout="desktop"
                currentIdx={currentIdx}
                questions={questions}
                currentAnswer={currentAnswer}
                setActiveId={goToQuestion}
                onFlag={onFlag}
              />
            </CardFooter>
          </Card>
        </div>

        {/* ── AREA KANAN: PANEL NAVIGASI ── */}
        <div className="space-y-4 lg:sticky lg:top-20 lg:col-span-4 lg:self-start">
          <Card className="overflow-hidden border-sky-100 bg-card shadow-none lg:border-sky-100 lg:shadow-sm">
            <CardHeader className="flex flex-row items-center gap-2 space-y-0 border-b border-sky-100 bg-[#F4F9FD] px-4 py-3 sm:px-5">
              <LayoutGrid className="h-4 w-4 text-[#269DD8]" aria-hidden />
              <h2 className="text-sm font-bold text-slate-800">
                {TEXT_CONTENT.sidebarTitle}
              </h2>
            </CardHeader>

            <CardContent className="space-y-3 p-3 sm:space-y-4 sm:p-4">
              {/* Stat mini: Dijawab / Ragu / Kosong */}
              <div className="grid grid-cols-3 divide-x divide-sky-100 overflow-hidden rounded-xl border border-sky-100 bg-[#F7FBFE] text-xs lg:gap-2 lg:divide-x-0 lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent">
                <div className="flex flex-col items-center gap-0.5 bg-green-50/70 px-1 py-2 lg:gap-1 lg:rounded-xl lg:border lg:border-green-200 lg:bg-green-50 lg:p-2.5">
                  <CheckCircle2 className="h-4 w-4 text-green-600" aria-hidden />
                  <span className="text-sm font-semibold text-green-700">{answeredCount}</span>
                  <span className="text-green-700">{TEXT_CONTENT.statusAnswered}</span>
                </div>
                <div className="flex flex-col items-center gap-0.5 bg-red-50/70 px-1 py-2 lg:gap-1 lg:rounded-xl lg:border lg:border-red-200 lg:bg-red-50 lg:p-2.5">
                  <AlertCircle className="h-4 w-4 text-red-600" aria-hidden />
                  <span className="text-sm font-semibold text-red-600">{flaggedCount}</span>
                  <span className="text-red-600">{TEXT_CONTENT.statusFlagged}</span>
                </div>
                <div className="flex flex-col items-center gap-0.5 px-1 py-2 lg:gap-1 lg:rounded-xl lg:border lg:border-slate-200 lg:bg-slate-50 lg:p-2.5">
                  <span className="h-4 w-4 rounded border-2 border-slate-400" />
                  <span className="text-sm font-semibold text-slate-800">{unansweredCount}</span>
                  <span className="text-slate-600">{TEXT_CONTENT.statusUnanswered}</span>
                </div>
              </div>

              {/* Grid navigasi nomor soal */}
              <ScrollArea className="h-auto lg:h-80">
                <div className="grid grid-cols-5 gap-2 pr-1 pt-1 sm:gap-1.5 sm:pr-3">
                  {questions.map((q, idx) => (
                    <button
                      key={q.id}
                      type="button"
                      aria-label={`Soal ${idx + 1}, ${getNavLabel(q.id)}`}
                      aria-current={q.id === activeId ? "step" : undefined}
                      onClick={() => goToQuestion(q.id)}
                      className={`h-11 w-full rounded-lg font-mono text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#269DD8] lg:h-9 ${getNavStyle(q.id)}`}
                    >
                      {(idx + 1).toString().padStart(2, "0")}
                    </button>
                  ))}
                </div>
              </ScrollArea>

              {/* Tombol Submit */}
              <SubmitTryoutButton
                isPending={isPending}
                answeredCount={answeredCount}
                unansweredCount={unansweredCount}
                total={questions.length}
                onSubmit={onSubmit}
                className="h-11 w-full bg-[#269DD8] font-bold text-white hover:bg-[#1A8CC8] active:bg-[#1270A0] lg:h-9"
              />
            </CardContent>
          </Card>

          {/* Tips card */}
          <div className="rounded-xl border border-sky-100 bg-[#F4F9FD] px-4 py-3 lg:rounded-2xl lg:border-0 lg:bg-[linear-gradient(135deg,#1270A0_0%,#1A8CC8_45%,#269DD8_100%)] lg:px-5 lg:py-4">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-[#1270A0] lg:mb-1.5 lg:text-sky-100">
              {TEXT_CONTENT.tipsTitle}
            </p>
            <p className="text-xs italic leading-relaxed text-slate-700 lg:text-sm lg:text-white/95">
              {TEXT_CONTENT.tipsDesc}
            </p>
          </div>
        </div>

      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-sky-100 bg-background/95 px-3 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] shadow-[0_-6px_18px_rgba(13,58,96,0.10)] backdrop-blur supports-[backdrop-filter]:bg-background/85 lg:hidden">
        <div className="mx-auto max-w-7xl">
          <QuestionControls
            layout="mobile"
            currentIdx={currentIdx}
            questions={questions}
            currentAnswer={currentAnswer}
            setActiveId={goToQuestion}
            onFlag={onFlag}
          />
        </div>
      </div>
    </main>
  );
});

TryoutMain.displayName = "TryoutMain";
