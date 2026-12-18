"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { TIMER_CONFIG } from "@/types/tryout";

interface ExamTimerProps {
  initialTimeLeft: number;
  isDisabled: boolean;
  onExpire: () => void;
  compact?: boolean;
}

export const ExamTimer = React.memo(({
  initialTimeLeft,
  isDisabled,
  onExpire,
  compact = false,
}: ExamTimerProps) => {
  const [timeLeft, setTimeLeft] = useState(initialTimeLeft);
  const deadline = useRef(performance.now() + initialTimeLeft * 1000);
  const didExpire = useRef(false);

  useEffect(() => {
    if (isDisabled) return;

    const updateTime = () => {
      const remaining = Math.max(0, Math.ceil((deadline.current - performance.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0 && !didExpire.current) {
        didExpire.current = true;
        onExpire();
      }
    };

    updateTime();
    const interval = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(interval);
  }, [isDisabled, onExpire]);

  const isCritical = timeLeft <= TIMER_CONFIG.criticalThresholdSeconds;
  const isWarning = !isCritical && timeLeft <= TIMER_CONFIG.warningThresholdSeconds;
  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, "0");
  const seconds = (timeLeft % 60).toString().padStart(2, "0");
  const toneClass = isCritical
    ? "animate-pulse motion-reduce:animate-none border-rose-600 bg-rose-600 text-white"
    : isWarning
      ? "border-amber-200 bg-amber-50 text-amber-800"
      : compact
        ? "border-transparent bg-transparent text-[#1270A0]"
        : "border-sky-200 bg-[#F7FBFE] text-[#1270A0]";

  return (
    <div
      role="timer"
      aria-label={`Sisa waktu ${minutes} menit ${seconds} detik`}
      className={`flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider tabular-nums transition-colors md:text-sm ${
        compact ? "rounded-full border px-2 py-0.5" : "rounded-lg border px-2.5 py-1 md:gap-2 md:px-3"
      } ${toneClass}`}
    >
      <Clock className="h-3.5 w-3.5" aria-hidden />
      <span>{minutes}:{seconds}</span>
    </div>
  );
});

ExamTimer.displayName = "ExamTimer";
