"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { TIMER_CONFIG } from "@/types/tryout";

interface ExamTimerProps {
  initialTimeLeft: number;
  isDisabled: boolean;
  onExpire: () => void;
}

export const ExamTimer = React.memo(({ initialTimeLeft, isDisabled, onExpire }: ExamTimerProps) => {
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
    ? "animate-pulse motion-reduce:animate-none border-red-600 bg-red-600 text-white"
    : isWarning
      ? "border-red-200 bg-red-50 text-red-600"
      : "border-[#269DD8]/35 bg-[#269DD8]/10 text-[#1270A0]";

  return (
    <div
      role="timer"
      aria-label={`Sisa waktu ${minutes} menit ${seconds} detik`}
      className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-semibold tracking-wider tabular-nums shadow-xs transition-colors md:gap-2 md:px-3 md:text-sm ${toneClass}`}
    >
      <Clock className="h-3.5 w-3.5" aria-hidden />
      <span>{minutes}:{seconds}</span>
    </div>
  );
});

ExamTimer.displayName = "ExamTimer";
