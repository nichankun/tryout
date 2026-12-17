"use client";

import { memo, useDeferredValue, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Package,
  Play,
  RotateCcw,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getPackageCover } from "@/lib/constants/package-covers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card";
import { getDiscountPercentage } from "@/lib/pricing";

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
  lastHistory?: { totalSkor: number; isLolos: boolean } | null;
}

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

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

  const description = isUnavailable
    ? "Paket ini sedang disiapkan dan akan tersedia setelah soal ditambahkan."
    : isFinished
      ? "Tinjau kembali hasil dan pembahasan, atau ulangi simulasi untuk meningkatkan skor."
      : isLocked
        ? "Buka akses untuk mengerjakan simulasi dan mempelajari pembahasan soal."
        : "Paket sudah terbuka. Mulai simulasi dan tinjau hasil latihanmu.";

  return (
    <Card className="group flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#269DD8]/45 hover:shadow-[0_18px_40px_-24px_rgba(38,157,216,0.26)] motion-reduce:transform-none motion-reduce:transition-none">
      <div className="relative aspect-[2.08/1] overflow-hidden bg-[#269DD8]/10">
        <Image
          src={cover.image}
          alt={cover.alt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute right-3.5 top-3.5 rounded-full border border-sky-100 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs backdrop-blur-sm">
          {isUnavailable ? "Segera hadir" : isFinished ? "Selesai dikerjakan" : isLocked ? "Belum dimiliki" : "Akses aktif"}
        </span>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3.5 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="line-clamp-1 text-lg font-bold tracking-tight text-slate-800">
              {vol.title}
            </CardTitle>
            <p className="mt-1 font-mono text-lg font-bold tracking-tight text-slate-800">
              {isUnavailable
                ? "Segera hadir"
                : isFinished && vol.lastHistory
                  ? `Skor ${vol.lastHistory.totalSkor}`
                  : isLocked
                    ? vol.harga === 0 ? "Gratis" : currencyFormatter.format(vol.harga)
                    : "Siap latihan"}
            </p>
            {isLocked && discountPercentage !== null && vol.hargaNormal !== null && (
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <s className="text-xs font-medium text-slate-400">{currencyFormatter.format(vol.hargaNormal)}</s>
                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                  Hemat {discountPercentage}%
                </span>
              </div>
            )}
          </div>

          {!isUnavailable && isFinished && vol.lastHistory ? (
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                vol.lastHistory.isLolos ? "bg-teal-50 text-teal-700" : "bg-amber-50 text-amber-700",
              )}
            >
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              {vol.lastHistory.isLolos ? "Lulus PG" : "Berlatih"}
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center rounded-full bg-[#269DD8]/10 px-2.5 py-1 text-[11px] font-semibold text-[#1270A0]">
              TWK · TIU · TKP
            </span>
          )}
        </div>

        <p className="line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">{description}</p>

        <div className="mt-auto grid grid-cols-2 gap-2 border-t border-sky-100 pt-3.5">
          <div className="flex items-center gap-2 rounded-xl border border-sky-100 bg-[#F7FBFE] px-3 py-2 text-xs font-semibold text-slate-700">
            <ClipboardList className="size-4 shrink-0 text-[#269DD8]" aria-hidden="true" />
            <span>{vol.totalSoal} soal</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-sky-100 bg-[#F7FBFE] px-3 py-2 text-xs font-semibold text-slate-700">
            <Clock3 className="size-4 shrink-0 text-[#269DD8]" aria-hidden="true" />
            <span>{vol.durasiMenit} menit</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="mt-auto p-5 pt-0">
        {isUnavailable ? (
          <Button disabled className="h-11 w-full rounded-xl">Belum tersedia</Button>
        ) : isLocked ? (
          <Button asChild className="h-11 w-full rounded-xl bg-[#269DD8] font-semibold text-white shadow-2xs transition-colors hover:bg-[#1A8CC8] active:bg-[#1270A0]">
            <Link href={`${ROUTES.checkout}/${vol.id}`}>
              {vol.harga === 0 ? "Ambil paket gratis" : "Lihat paket"}
              <ArrowRight className="ml-2 size-4" aria-hidden="true" />
            </Link>
          </Button>
        ) : isFinished ? (
          <Button asChild className="h-11 w-full rounded-xl bg-[#269DD8] font-semibold text-white shadow-2xs transition-colors hover:bg-[#1A8CC8] active:bg-[#1270A0]">
            <Link href={`${ROUTES.tryout}/${vol.id}`}>
              <RotateCcw className="mr-2 size-4" aria-hidden="true" />
              Ulangi simulasi
            </Link>
          </Button>
        ) : (
          <Button asChild className="h-11 w-full rounded-xl bg-[#1270A0] font-semibold text-white shadow-2xs transition-colors hover:bg-[#0E5A82]">
            <Link href={`${ROUTES.tryout}/${vol.id}`}>
              <Play className="mr-2 size-4 fill-current" aria-hidden="true" />
              Mulai paket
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
        <div className="relative w-full sm:max-w-[300px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <Input
            type="search"
            placeholder="Cari paket latihan..."
            aria-label="Cari paket latihan"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 rounded-xl border-sky-100 bg-white pl-10 text-sm shadow-2xs placeholder:text-slate-400 focus-visible:border-[#269DD8] focus-visible:ring-2 focus-visible:ring-[#269DD8]/20"
          />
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
          <p className="mt-1 text-sm text-slate-500">
            {emptyDescription}
          </p>
        </div>
      )}
    </div>
  );
}
