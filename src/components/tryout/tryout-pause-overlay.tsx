"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, WifiOff } from "lucide-react";

interface TryoutPauseOverlayProps {
  isPaused: boolean;
  pauseReason: "offline" | "hidden" | null;
  onResume: () => void;
}

export const TryoutPauseOverlay = React.memo(({
  isPaused,
  pauseReason,
  onResume,
}: TryoutPauseOverlayProps) => {
  if (!isPaused) return null;

  const isOffline = pauseReason === "offline";
  const isOnline = typeof navigator !== "undefined" && navigator.onLine;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-[#F4F9FD]/90 p-5 backdrop-blur-md animate-in fade-in duration-300">
      <div className="w-full max-w-md rounded-2xl border border-sky-100 bg-white p-6 text-center shadow-[0_20px_50px_-24px_rgba(18,112,160,0.35)] sm:p-8">
        <div
          className={`mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl ${
            isOffline ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"
          }`}
        >
          {isOffline ? (
            <WifiOff className="size-8 animate-pulse" aria-hidden="true" />
          ) : (
            <AlertCircle className="size-8 animate-pulse" aria-hidden="true" />
          )}
        </div>

        <h2 className="text-lg font-semibold tracking-tight text-slate-800 sm:text-xl">
          Ujian Terhenti Sementara
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {isOffline
            ? "Koneksi internet terputus. Waktu ujian tetap berjalan dan jawaban hanya tersimpan setelah tersambung kembali."
            : "Sistem mendeteksi Anda berpindah dari halaman ujian. Waktu ujian tetap berjalan. Kembali ke halaman untuk melanjutkan."}
        </p>

        <Button
          size="lg"
          onClick={onResume}
          disabled={!isOnline}
          className={`mt-6 h-10 w-full rounded-xl text-sm font-semibold ${
            isOnline
              ? "bg-[#269DD8] text-white hover:bg-[#1A8CC8] active:bg-[#1270A0]"
              : "cursor-not-allowed bg-sky-50 text-sky-300"
          }`}
        >
          {isOnline ? "Saya Sudah Kembali Siap" : "Menunggu Koneksi..."}
        </Button>
      </div>
    </div>
  );
});
TryoutPauseOverlay.displayName = "TryoutPauseOverlay";
