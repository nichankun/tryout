"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TEXT_CONTENT } from "@/types/tryout";
import { ExamTimer } from "./exam-timer";

interface TryoutHeaderProps {
  packageTitle: string;
  isPending: boolean;
  initialTime: number;
  currentQuestionNumber: number;
  totalQuestions: number;
  onAutoSubmit: () => void;
}

export const TryoutHeader = React.memo(({
  packageTitle,
  isPending,
  initialTime,
  currentQuestionNumber,
  totalQuestions,
  onAutoSubmit,
}: TryoutHeaderProps) => {
  const [isPinnedHidden, setIsPinnedHidden] = useState(false);
  const [isScrolledHidden, setIsScrolledHidden] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      if (currentY <= 24) {
        setIsScrolledHidden(false);
        lastScrollYRef.current = currentY;
        return;
      }

      if (delta > 8 && currentY > 56) {
        setIsScrolledHidden(true);
        lastScrollYRef.current = currentY;
      } else if (delta < -12) {
        setIsScrolledHidden(false);
        lastScrollYRef.current = currentY;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isCompactFloating = isPinnedHidden || isScrolledHidden;

  const handleToggleHeader = () => {
    if (isCompactFloating) {
      setIsPinnedHidden(false);
      setIsScrolledHidden(false);
      return;
    }
    setIsPinnedHidden(true);
  };

  return (
    <header className="sticky top-0 z-50 h-12 w-full pointer-events-none">
      {/* Bar penuh yang sembunyi mulus saat scroll atau diminimalkan */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-12 border-b border-sky-100 bg-white/95 backdrop-blur transition-all duration-200 motion-reduce:transition-none ${
          isCompactFloating
            ? "-translate-y-full opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100 pointer-events-auto"
        }`}
      />

      <div className="relative mx-auto flex h-12 max-w-7xl items-center justify-between gap-2 px-3 md:gap-4 md:px-6">
        {/* Identitas ujian ringkas 1 baris */}
        <div
          className={`flex min-w-0 items-center gap-2.5 transition-all duration-200 motion-reduce:transition-none ${
            isCompactFloating
              ? "-translate-y-full opacity-0 pointer-events-none"
              : "translate-y-0 opacity-100 pointer-events-auto"
          }`}
        >
          <span className="shrink-0 rounded-md bg-[#269DD8]/12 px-2 py-0.5 text-[11px] font-bold tracking-wide text-[#1270A0]">
            {TEXT_CONTENT.headerBadge}
          </span>
          <div className="hidden min-w-0 items-center gap-2 sm:flex">
            <h1 className="truncate text-xs font-semibold text-slate-800 md:text-sm">
              {TEXT_CONTENT.headerTitle}
            </h1>
            <span className="hidden text-xs text-slate-300 md:inline" aria-hidden="true">·</span>
            <span className="hidden shrink-0 text-xs font-medium text-slate-500 md:inline">
              {packageTitle}
            </span>
          </div>
        </div>

        {/* Kapsul timer persisten ketika header tersembunyi */}
        <div
          className={`pointer-events-auto flex shrink-0 items-center transition-all duration-200 motion-reduce:transition-none ${
            isCompactFloating
              ? "gap-1 rounded-full border border-sky-200/90 bg-white/95 p-1 shadow-[0_8px_24px_-10px_rgba(18,112,160,0.28)] backdrop-blur"
              : "gap-1.5"
          }`}
        >
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className={`h-7 shrink-0 gap-1 px-2 text-[11px] font-semibold text-[#1270A0] hover:bg-sky-50 hover:text-[#1270A0] lg:hidden ${
                isCompactFloating
                  ? "rounded-full border-0 bg-[#F7FBFE]"
                  : "rounded-lg border-sky-200 bg-white"
              }`}
              aria-label={`Buka navigasi soal. Soal ${currentQuestionNumber} dari ${totalQuestions} sedang dibuka.`}
            >
              <LayoutGrid className="size-3.5" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Soal</span>
              <span className="rounded bg-[#269DD8]/10 px-1 py-0.5 text-[10px] tabular-nums">
                {String(currentQuestionNumber).padStart(2, "0")}/{totalQuestions}
              </span>
            </Button>
          </SheetTrigger>

          <ExamTimer
            initialTimeLeft={initialTime}
            onExpire={onAutoSubmit}
            isDisabled={isPending}
            compact={isCompactFloating}
          />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={handleToggleHeader}
                aria-label={isCompactFloating ? "Tampilkan header ujian" : "Sembunyikan header agar jarak pandang lebih luas"}
                aria-expanded={!isCompactFloating}
                className={`text-slate-400 hover:bg-sky-50 hover:text-[#1270A0] ${
                  isCompactFloating ? "size-7 rounded-full" : "rounded-lg"
                }`}
              >
                {isCompactFloating ? (
                  <ChevronDown className="size-4" aria-hidden="true" />
                ) : (
                  <ChevronUp className="size-4" aria-hidden="true" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>{isCompactFloating ? "Tampilkan header" : "Sembunyikan header"}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </header>
  );
});

TryoutHeader.displayName = "TryoutHeader";
