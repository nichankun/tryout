"use client";

import { memo, useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Package,
  Play,
  RotateCcw,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getPackageCover } from "@/lib/constants/package-covers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { PackageCoverBanner } from "@/components/package/package-cover-banner";
import { PACKAGE_CARD_CLASS, PackageMetaChips } from "@/components/package/package-meta-chips";
import { formatIdr, getDiscountPercentage } from "@/lib/pricing";

const ROUTES = { tryout: "/tryout", checkout: "/checkout" } as const;

export interface TryoutVolume {
  id: number;
  title: string;
  totalSoal: number;
  durasiMenit: number;
  harga: number;
  hargaNormal: number | null;
  isUnlocked: boolean;
  isAvailable: boolean;
  lastHistory?: { id: string; totalSkor: number; isLolos: boolean } | null;
  bestScore?: number | null;
}

const VolumeCard = memo(function VolumeCard({
  vol,
  coverIndex,
}: {
  vol: TryoutVolume;
  coverIndex: number;
}) {
  const cover = getPackageCover(null, coverIndex, vol.title);
  const isFinished = Boolean(vol.lastHistory);
  const isLocked = !vol.isUnlocked;
  const isUnavailable = !vol.isAvailable;
  const discountPercentage = getDiscountPercentage(vol.harga, vol.hargaNormal);
  const displayScore = vol.bestScore ?? vol.lastHistory?.totalSkor ?? 0;

  const description = isUnavailable
    ? "Paket sedang disiapkan dan akan tersedia setelah soal lengkap."
    : isFinished
      ? "Lihat analisis dan pembahasan, atau ulangi simulasi kapan saja."
      : isLocked
        ? "Buka akses paket untuk simulasi berbatas waktu dan pembahasan."
        : "Paket aktif. Mulai simulasi lengkap dengan skor dan pembahasan.";

  const statusPill = isUnavailable
    ? { label: "Segera hadir", tone: "bg-slate-100 text-slate-600" }
    : isFinished && vol.lastHistory
      ? vol.lastHistory.isLolos
        ? { label: "Target tercapai", tone: "bg-teal-50 text-teal-700" }
        : { label: "Selesai dikerjakan", tone: "bg-sky-50 text-[#1270A0]" }
      : isLocked
        ? { label: "Belum dimiliki", tone: "bg-slate-100 text-slate-600" }
        : { label: "Akses aktif", tone: "bg-[#269DD8]/10 text-[#1270A0]" };

  return (
    <Card className={PACKAGE_CARD_CLASS}>
      <PackageCoverBanner
        src={cover.image}
        alt={cover.alt}
        title={vol.title}
        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
      />

      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2.5">
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                statusPill.tone,
              )}
            >
              {isFinished && vol.lastHistory?.isLolos ? (
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
              ) : null}
              {statusPill.label}
            </span>

            {isFinished && vol.lastHistory ? (
              <Link
                href={`/dashboard/${vol.id}/hasil?historyId=${vol.lastHistory.id}`}
                className="shrink-0 text-xs font-semibold text-[#1270A0] transition-colors hover:text-[#269DD8] hover:underline"
              >
                Lihat hasil
              </Link>
            ) : isLocked && discountPercentage !== null ? (
              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                Hemat {discountPercentage}%
              </span>
            ) : null}
          </div>

          {isUnavailable ? (
            <p className="text-xs font-medium text-slate-400">Segera hadir</p>
          ) : isFinished && vol.lastHistory ? (
            <p className="text-xs font-medium text-slate-500">
              Skor terbaik{" "}
              <strong className="font-mono text-sm font-bold tabular-nums text-slate-800">
                {displayScore}
              </strong>
            </p>
          ) : isLocked ? (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-mono text-base font-bold tracking-tight text-slate-800">
                {vol.harga === 0 ? "Gratis" : formatIdr(vol.harga)}
              </span>
              {discountPercentage !== null && vol.hargaNormal !== null ? (
                <s className="text-xs font-medium text-slate-400">
                  {formatIdr(vol.hargaNormal)}
                </s>
              ) : null}
            </div>
          ) : (
            <p className="text-xs font-medium text-[#1270A0]">Siap dikerjakan</p>
          )}
        </div>

        <p className="min-h-10 text-sm leading-5 text-slate-500">{description}</p>

        <PackageMetaChips questionCount={vol.totalSoal} durationMinutes={vol.durasiMenit} />
      </CardContent>

      <CardFooter className="mt-auto p-5 pt-0">
        {isUnavailable ? (
          <Button disabled className="h-10 w-full rounded-xl">Belum tersedia</Button>
        ) : isLocked ? (
          <Button
            asChild
            className="h-10 w-full rounded-xl bg-[#269DD8] text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#1A8CC8] active:bg-[#1270A0]"
          >
            <Link href={`${ROUTES.checkout}/${vol.id}`}>
              {vol.harga === 0 ? "Ambil paket gratis" : "Buka akses paket"}
              <ArrowRight className="ml-2 size-4" aria-hidden="true" />
            </Link>
          </Button>
        ) : isFinished ? (
          <Button
            asChild
            className="h-10 w-full rounded-xl bg-[#269DD8] text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#1A8CC8] active:bg-[#1270A0]"
          >
            <Link href={`${ROUTES.tryout}/${vol.id}`}>
              <RotateCcw className="mr-2 size-4" aria-hidden="true" />
              Ulangi simulasi
            </Link>
          </Button>
        ) : (
          <Button
            asChild
            className="h-10 w-full rounded-xl bg-[#1270A0] text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#0E5A82]"
          >
            <Link href={`${ROUTES.tryout}/${vol.id}`}>
              <Play className="mr-2 size-4 fill-current" aria-hidden="true" />
              Mulai simulasi
              <ArrowRight className="ml-2 size-4" aria-hidden="true" />
            </Link>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
});

export function TryoutGrid({ volumes }: { volumes: TryoutVolume[] }) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const lowerQuery = deferredQuery.trim().toLocaleLowerCase("id-ID");
    return volumes.filter(
      (volume) =>
        volume.title.toLocaleLowerCase("id-ID").includes(lowerQuery) ||
        volume.id.toString().includes(lowerQuery),
    );
  }, [deferredQuery, volumes]);

  const coverOrder = useMemo(
    () => new Map(volumes.map((volume, index) => [volume.id, index] as const)),
    [volumes],
  );
  const EmptyIcon = volumes.length > 0 ? Search : Package;
  const emptyTitle = volumes.length > 0 ? "Paket tidak ditemukan" : "Belum ada paket tryout";
  const emptyDescription = volumes.length > 0
    ? `Tidak ada paket yang cocok dengan pencarian “${query}”.`
    : "Paket tryout yang siap dikerjakan akan muncul di halaman ini.";

  return (
    <div className="space-y-4">
      {volumes.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-[300px]">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder="Cari paket latihan..."
              aria-label="Cari paket latihan"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-9 rounded-xl border-sky-100 bg-white pl-10 text-sm shadow-2xs placeholder:text-slate-400 focus-visible:border-[#269DD8] focus-visible:ring-2 focus-visible:ring-[#269DD8]/20"
            />
          </div>
          <span className="hidden text-xs font-medium text-slate-500 sm:inline">
            {filtered.length} paket tersedia
          </span>
        </div>
      ) : null}

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((volume) => (
            <VolumeCard key={volume.id} vol={volume} coverIndex={coverOrder.get(volume.id) ?? 0} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-sky-100 bg-white py-10 text-center">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#269DD8]/10 text-[#269DD8]">
            <EmptyIcon className="size-5" aria-hidden="true" />
          </span>
          <h3 className="mt-3 text-base font-semibold text-slate-800">{emptyTitle}</h3>
          <p className="mt-1 text-sm text-slate-500">{emptyDescription}</p>
        </div>
      )}
    </div>
  );
}
