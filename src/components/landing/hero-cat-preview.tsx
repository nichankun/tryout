"use client";

import { useEffect, useState } from "react";

type SubtestCode = "TWK" | "TIU" | "TKP";

interface DemoStep {
  subtest: SubtestCode;
  questionNum: number;
  prompt: string;
  selectedIndex: number;
  selectedAnswerText: string;
  progress: Record<SubtestCode, number>;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;
const OPTION_WIDTHS = ["w-3/4", "w-5/6", "w-2/3", "w-4/5"] as const;
const SUBTESTS: SubtestCode[] = ["TWK", "TIU", "TKP"];
const INITIAL_SECONDS = 98 * 60 + 42;

const DEMO_STEPS: DemoStep[] = [
  {
    subtest: "TWK",
    questionNum: 14,
    prompt: "Penerapan prinsip keadilan dalam pelayanan publik tercermin melalui...",
    selectedIndex: 1,
    selectedAnswerText: "Melayani setiap warga setara tanpa diskriminasi",
    progress: { TWK: 82, TIU: 74, TKP: 84 },
  },
  {
    subtest: "TIU",
    questionNum: 42,
    prompt: "Semua peserta rutin evaluasi memahami pola soal. Raka rutin evaluasi...",
    selectedIndex: 2,
    selectedAnswerText: "Raka memahami pola soal ujian secara terstruktur",
    progress: { TWK: 86, TIU: 92, TKP: 84 },
  },
  {
    subtest: "TKP",
    questionNum: 78,
    prompt: "Saat antrean melambat di jam padat layanan, tindakan terbaik adalah...",
    selectedIndex: 0,
    selectedAnswerText: "Memberi informasi jelas dan sigap membantu solusi",
    progress: { TWK: 86, TIU: 92, TKP: 95 },
  },
];

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function HeroCatPreview() {
  const [stepIndex, setStepIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);

  useEffect(() => {
    const countdownTimer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 60 ? prev - 1 : INITIAL_SECONDS));
    }, 1000);

    const stepTimer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % DEMO_STEPS.length);
    }, 3800);

    return () => {
      window.clearInterval(countdownTimer);
      window.clearInterval(stepTimer);
    };
  }, []);

  const current = DEMO_STEPS[stepIndex];

  return (
    <div aria-hidden="true" className="relative mx-auto w-full min-w-0 max-w-[540px] lg:max-w-[560px]">
      {/* Soft sky halo so card stands out crisply against SSCASN blue backdrop */}
      <div className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.22),transparent_70%)] blur-2xl" />

      <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-white/85 bg-white text-slate-800 shadow-[0_24px_56px_-18px_rgba(12,68,98,0.4)]">
        {/* Minimal top bar */}
        <div className="flex items-center justify-between border-b border-sky-100 px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2">
            <span className="hero-status-dot h-2 w-2 rounded-full bg-[#269DD8]" />
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#1270A0] sm:text-xs">
              Simulasi CAT
            </span>
          </div>
          <span className="rounded-full bg-[#269DD8]/10 px-3 py-1 font-mono text-xs font-bold tabular-nums text-[#1270A0] sm:text-sm">
            {formatCountdown(secondsLeft)}
          </span>
        </div>

        {/* Subtest tabs & question counter */}
        <div className="px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 rounded-lg bg-[#269DD8]/8 p-1">
              {SUBTESTS.map((code) => {
                const active = code === current.subtest;
                return (
                  <span
                    key={code}
                    className={`rounded-md px-2.5 py-1 text-[0.68rem] font-bold transition-colors duration-200 sm:px-3 sm:text-xs ${
                      active ? "bg-[#269DD8] text-white" : "text-slate-500"
                    }`}
                  >
                    {code}
                  </span>
                );
              })}
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-500">
              Soal {current.questionNum}/110
            </span>
          </div>

          {/* Concise question prompt */}
          <p className="mt-3.5 line-clamp-2 min-h-[2.5rem] text-xs font-medium leading-relaxed text-slate-700 sm:text-sm">
            {current.prompt}
          </p>

          {/* Clean 4 option rows */}
          <div className="mt-3 space-y-2">
            {OPTION_LETTERS.map((letter, idx) => {
              const isSelected = idx === current.selectedIndex;
              return (
                <div
                  key={letter}
                  className={`flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2 transition-colors duration-200 ${
                    isSelected
                      ? "border-[#269DD8]/50 bg-[#269DD8]/[0.07]"
                      : "border-slate-100 bg-slate-50/50"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[0.65rem] font-bold transition-colors duration-200 sm:h-6 sm:w-6 sm:text-xs ${
                      isSelected ? "bg-[#269DD8] text-white" : "bg-slate-200/80 text-slate-500"
                    }`}
                  >
                    {letter}
                  </span>
                  {isSelected ? (
                    <span className="min-w-0 truncate text-xs font-semibold text-[#1270A0] sm:text-[0.8rem]">
                      {current.selectedAnswerText}
                    </span>
                  ) : (
                    <span className={`block h-2 rounded-full bg-slate-200/80 ${OPTION_WIDTHS[idx]}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Clean integrated score summary footer */}
        <div className="border-t border-sky-100 bg-[#269DD8]/[0.05] px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Skor &amp; Pembahasan</span>
            <span className="font-semibold text-[#1270A0]">Otomatis</span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-3">
            {SUBTESTS.map((code) => {
              const isActive = code === current.subtest;
              return (
                <div key={code}>
                  <div className="flex items-center justify-between text-[0.65rem] font-semibold">
                    <span className={isActive ? "text-[#1270A0]" : "text-slate-500"}>{code}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-sky-100">
                    <span
                      style={{ width: `${current.progress[code]}%` }}
                      className={`block h-full rounded-full transition-[width] duration-500 ease-out ${
                        isActive ? "bg-[#269DD8]" : "bg-[#269DD8]/55"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
