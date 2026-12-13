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

      if (delta > 8 && currentY > 48) {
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
    <header
      className={`sticky top-0 z-50 w-full pointer-events-none transition-[height] duration-200 motion-reduce:transition-none ${
        isPinnedHidden ? "h-0 overflow-visible" : "h-11"
      }`}
    >
      {/* Latar penuh solid (hilang saat disembunyikan agar tidak menutupi teks soal) */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-11 border-b border-purple-200 bg-background shadow-xs transition-all duration-200 motion-reduce:transition-none ${
          isCompactFloating
            ? "-translate-y-full opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100 pointer-events-auto"
        }`}
      />

      <div className="container relative mx-auto flex h-11 items-center justify-between gap-2 px-3 md:gap-4 md:px-6">
        {/* Identitas ujian ringkas 1 baris */}
        <div
          className={`flex min-w-0 items-center gap-2 transition-all duration-200 motion-reduce:transition-none ${
            isCompactFloating
              ? "-translate-y-full opacity-0 pointer-events-none"
              : "translate-y-0 opacity-100 pointer-events-auto"
          }`}
        >
          <div className="shrink-0 rounded-md bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
            {TEXT_CONTENT.headerBadge}
          </div>
          <div className="hidden min-w-0 items-center gap-2 sm:flex">
            <h1 className="truncate text-xs font-semibold text-foreground md:text-sm">
              {TEXT_CONTENT.headerTitle}
            </h1>
            <span className="hidden text-xs text-border md:inline" aria-hidden="true">|</span>
            <span className="hidden shrink-0 text-xs text-muted-foreground md:inline">
              {TEXT_CONTENT.headerSubtitle} {packageTitle}
            </span>
          </div>
        </div>

        {/* Timer persisten + pemicu peta soal mobile + tombol ringkas header */}
        <div
          className={`pointer-events-auto flex shrink-0 items-center gap-1.5 transition-all duration-200 motion-reduce:transition-none ${
            isCompactFloating
              ? "mt-1 rounded-full border border-purple-200 bg-background/95 px-2 py-1 shadow-md"
              : ""
          }`}
        >
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="h-7 shrink-0 gap-1 rounded-md border-purple-200 px-2 text-[11px] font-semibold text-primary hover:bg-purple-50 hover:text-primary lg:hidden"
              aria-label={`Buka navigasi soal. Soal ${currentQuestionNumber} dari ${totalQuestions} sedang dibuka.`}
            >
              <LayoutGrid className="size-3.5" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Soal</span>
              <span className="rounded bg-primary/10 px-1 py-0.5 text-[10px] tabular-nums">
                {String(currentQuestionNumber).padStart(2, "0")}/{totalQuestions}
              </span>
            </Button>
          </SheetTrigger>

          <ExamTimer initialTimeLeft={initialTime} onExpire={onAutoSubmit} isDisabled={isPending} />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={handleToggleHeader}
                aria-label={isCompactFloating ? "Tampilkan header ujian" : "Sembunyikan header agar jarak pandang lebih luas"}
                aria-expanded={!isCompactFloating}
                className="rounded-md text-muted-foreground hover:bg-purple-50 hover:text-primary"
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
