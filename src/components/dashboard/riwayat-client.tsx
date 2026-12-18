"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
  XCircle,
} from "lucide-react";
import { FilterMenu } from "@/components/dashboard/filter-menu";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SKD_TRAINING_THRESHOLDS } from "@/lib/constants/scoring";
import { formatRiwayatDate } from "@/lib/riwayat-utils";

export interface RiwayatItem {
  id: string;
  packageId: number;
  packageTitle: string;
  skorTwk: number;
  skorTiu: number;
  skorTkp: number;
  totalSkor: number;
  isLolos: boolean;
  endTimeIso: string;
  durationLabel: string | null;
}

type StatusFilter = "all" | "passed" | "below";
type SortOption = "newest" | "highest" | "lowest";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "passed", label: "Target Tercapai" },
  { value: "below", label: "Di Bawah Target" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "highest", label: "Skor Tertinggi" },
  { value: "lowest", label: "Skor Terendah" },
] as const;

const ITEMS_PER_PAGE = 6;

function detailHasilUrl(packageId: number, historyId: string) {
  return `/dashboard/${packageId}/hasil?historyId=${historyId}`;
}

function pembahasanUrl(packageId: number, historyId: string) {
  return `/dashboard/${packageId}/pembahasan?historyId=${historyId}`;
}

function ScoreCell({ score, threshold }: { score: number; threshold: number }) {
  const passed = score >= threshold;
  return (
    <span
      className={`inline-flex items-center justify-end gap-1.5 font-mono text-sm font-semibold tabular-nums ${
        passed ? "text-teal-700" : "text-rose-600"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${passed ? "bg-teal-500" : "bg-rose-400"}`}
      />
      {score}
    </span>
  );
}

function StatusBadge({ isLolos }: { isLolos: boolean }) {
  const Icon = isLolos ? CheckCircle2 : XCircle;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
        isLolos
          ? "border-teal-200 bg-teal-50 text-teal-700"
          : "border-amber-200 bg-amber-50 text-amber-700"
      }`}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {isLolos ? "Target Tercapai" : "Di Bawah Target"}
    </span>
  );
}

export function RiwayatClient({ histories }: { histories: RiwayatItem[] }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [packageFilter, setPackageFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const deferredQuery = useDeferredValue(query);
  const listTopRef = useRef<HTMLDivElement>(null);

  const uniquePackages = useMemo(() => {
    const map = new Map<number, string>();
    for (const item of histories) {
      if (!map.has(item.packageId)) map.set(item.packageId, item.packageTitle);
    }
    return [...map.entries()].map(([id, title]) => ({ id: String(id), title }));
  }, [histories]);

  const filtered = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLocaleLowerCase("id-ID");

    const list = histories.filter((item) => {
      if (statusFilter === "passed" && !item.isLolos) return false;
      if (statusFilter === "below" && item.isLolos) return false;
      if (packageFilter !== "all" && String(item.packageId) !== packageFilter) return false;
      if (normalizedQuery) {
        const matchesTitle = item.packageTitle
          .toLocaleLowerCase("id-ID")
          .includes(normalizedQuery);
        const matchesId = item.id.toLowerCase().includes(normalizedQuery);
        if (!matchesTitle && !matchesId) return false;
      }
      return true;
    });

    if (sortBy === "highest") {
      return [...list].sort((a, b) => b.totalSkor - a.totalSkor);
    }
    if (sortBy === "lowest") {
      return [...list].sort((a, b) => a.totalSkor - b.totalSkor);
    }
    return list;
  }, [deferredQuery, histories, packageFilter, sortBy, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const rangeStart = filtered.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = startIndex + paginatedItems.length;

  const hasActiveFilter =
    query.trim() !== "" || statusFilter !== "all" || packageFilter !== "all" || sortBy !== "newest";

  const resetFilters = () => {
    setQuery("");
    setStatusFilter("all");
    setPackageFilter("all");
    setSortBy("newest");
    setCurrentPage(1);
  };

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    setCurrentPage(clamped);
    const anchor = listTopRef.current;
    if (anchor && anchor.getBoundingClientRect().top < 16) {
      anchor.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div ref={listTopRef} className="space-y-4">
      {/* ── FILTER & SEARCH TOOLBAR ── */}
      <div className="flex flex-col gap-3 rounded-2xl border border-sky-100 bg-white p-3.5 shadow-[0_10px_28px_-22px_rgba(18,112,160,0.2)] sm:p-4">
        <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari paket tryout..."
                aria-label="Cari paket tryout"
                className="h-9 rounded-xl border-sky-100 bg-[#F7FBFE] pl-9 text-xs shadow-none placeholder:text-slate-400 focus-visible:border-[#269DD8] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#269DD8]/20 sm:text-sm"
              />
            </div>

            <div
              className="inline-flex w-fit max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-xl border border-sky-100 bg-[#F7FBFE] p-1"
              role="group"
              aria-label="Filter status kelulusan target"
            >
              {STATUS_OPTIONS.map((option) => {
                const active = statusFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setStatusFilter(option.value);
                      setCurrentPage(1);
                    }}
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-white text-[#1270A0] shadow-2xs ring-1 ring-sky-100"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {uniquePackages.length > 1 ? (
              <FilterMenu
                ariaLabel="Filter berdasarkan paket"
                value={packageFilter}
                onValueChange={(nextValue) => {
                  setPackageFilter(nextValue);
                  setCurrentPage(1);
                }}
                options={[
                  { value: "all", label: "Semua Paket" },
                  ...uniquePackages.map((pkg) => ({ value: pkg.id, label: pkg.title })),
                ]}
              />
            ) : null}

            <FilterMenu
              ariaLabel="Urutkan riwayat"
              value={sortBy}
              onValueChange={(nextValue) => {
                setSortBy(nextValue as SortOption);
                setCurrentPage(1);
              }}
              options={SORT_OPTIONS}
              icon={SlidersHorizontal}
            />

            {hasActiveFilter ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="h-9 rounded-xl px-2.5 text-xs font-semibold text-slate-500 hover:bg-sky-50 hover:text-[#1270A0]"
              >
                <RotateCcw className="mr-1.5 size-3.5" aria-hidden="true" />
                Reset
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {/* ── EMPTY FILTER RESULT ── */}
      {filtered.length === 0 ? (
        <Card className="rounded-2xl border border-sky-100 bg-white py-10 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
          <CardContent className="flex flex-col items-center justify-center p-0 px-4 text-center">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#269DD8]/10 text-[#269DD8]">
              <FileSearch className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-base font-bold text-slate-800">
              Tidak ada sesi yang cocok
            </p>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Ubah kata kunci pencarian atau filter status untuk melihat riwayat ujian lainnya.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="mt-4 h-9 rounded-xl border-sky-200 px-4 text-xs font-semibold text-[#1270A0] hover:bg-[#269DD8]/8"
            >
              Tampilkan semua riwayat
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* ── MOBILE & TABLET CARDS (< xl) ── */}
          <section className="space-y-3 xl:hidden" aria-label="Daftar riwayat tryout">
            <div className="flex items-center justify-between px-1 py-0.5 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <BarChart3 className="size-4 text-[#269DD8]" aria-hidden="true" />
                Menampilkan {rangeStart}–{rangeEnd} dari {filtered.length} sesi
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {paginatedItems.map((item) => {
              const scoreTiles = [
                {
                  label: "TWK",
                  score: item.skorTwk,
                  passed: item.skorTwk >= SKD_TRAINING_THRESHOLDS.twk,
                },
                {
                  label: "TIU",
                  score: item.skorTiu,
                  passed: item.skorTiu >= SKD_TRAINING_THRESHOLDS.tiu,
                },
                {
                  label: "TKP",
                  score: item.skorTkp,
                  passed: item.skorTkp >= SKD_TRAINING_THRESHOLDS.tkp,
                },
              ];

              return (
                <Card
                  key={item.id}
                  className="gap-0 rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_10px_28px_-22px_rgba(18,112,160,0.2)] ring-0"
                >
                  <CardContent className="space-y-3.5 p-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-800">
                          {item.packageTitle}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <time dateTime={item.endTimeIso}>{formatRiwayatDate(item.endTimeIso)}</time>
                          {item.durationLabel ? (
                            <>
                              <span aria-hidden="true" className="text-slate-300">·</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock3 className="size-3 text-slate-400" aria-hidden="true" />
                                {item.durationLabel}
                              </span>
                            </>
                          ) : null}
                        </div>
                      </div>
                      <StatusBadge isLolos={item.isLolos} />
                    </div>

                    <div className="grid grid-cols-4 gap-2" aria-label="Rincian skor">
                      {scoreTiles.map((tile) => (
                        <div
                          key={tile.label}
                          className="rounded-xl border border-sky-100 bg-[#F7FBFE] px-2 py-2 text-center"
                        >
                          <span className="block text-[10px] font-semibold text-slate-500">
                            {tile.label}
                          </span>
                          <span
                            className={`mt-0.5 block font-mono text-sm font-bold tabular-nums ${
                              tile.passed ? "text-teal-700" : "text-rose-600"
                            }`}
                          >
                            {tile.score}
                          </span>
                        </div>
                      ))}
                      <div className="rounded-xl border border-sky-200/80 bg-[#269DD8]/10 px-2 py-2 text-center">
                        <span className="block text-[10px] font-semibold text-[#1270A0]">
                          Total
                        </span>
                        <span className="mt-0.5 block font-mono text-sm font-bold tabular-nums text-slate-800">
                          {item.totalSkor}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        asChild
                        className="h-9 rounded-xl border-sky-200 bg-white px-3 text-xs font-semibold text-[#1270A0] hover:bg-[#269DD8]/8 hover:text-[#1270A0]"
                      >
                        <Link href={detailHasilUrl(item.packageId, item.id)}>
                          Hasil Analisis
                          <ChevronRight className="ml-1 size-3.5" aria-hidden="true" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        asChild
                        className="h-9 rounded-xl bg-[#269DD8]/10 px-3 text-xs font-semibold text-[#1270A0] hover:bg-[#269DD8]/18 hover:text-[#1270A0]"
                      >
                        <Link href={pembahasanUrl(item.packageId, item.id)}>
                          <BookOpen className="mr-1.5 size-3.5" aria-hidden="true" />
                          Pembahasan
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            </div>
          </section>

          {/* ── DESKTOP TABLE (xl+) ── */}
          <Card className="hidden w-full gap-0 overflow-hidden rounded-2xl border border-sky-100 bg-white py-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0 xl:block">
            <CardHeader className="flex flex-row items-center justify-between border-b border-sky-100 bg-[#F7FBFE] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <BarChart3 className="size-4 text-[#269DD8]" aria-hidden="true" />
                <span className="text-sm font-bold text-slate-800">
                  Daftar Sesi Tryout
                </span>
              </div>
              <span className="text-xs font-medium text-slate-500">
                Menampilkan {rangeStart}–{rangeEnd} dari {filtered.length} sesi
              </span>
            </CardHeader>

            <CardContent className="overflow-x-auto p-0">
              <Table>
                <TableHeader className="bg-[#F7FBFE]/60">
                  <TableRow className="border-b border-sky-100 hover:bg-transparent">
                    <TableHead className="py-3 pl-5 pr-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Paket
                    </TableHead>
                    <TableHead className="px-2.5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      TWK
                    </TableHead>
                    <TableHead className="px-2.5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      TIU
                    </TableHead>
                    <TableHead className="px-2.5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      TKP
                    </TableHead>
                    <TableHead className="px-3 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Total
                    </TableHead>
                    <TableHead className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Status
                    </TableHead>
                    <TableHead className="px-3 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Tanggal
                    </TableHead>
                    <TableHead className="py-3 pl-3 pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Aksi
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedItems.map((item) => (
                    <TableRow
                      key={item.id}
                      className="border-b border-sky-100/70 transition-colors hover:bg-[#F7FBFE]/80"
                    >
                      <TableCell className="py-3.5 pl-5 pr-3">
                        <div className="min-w-0">
                          <Link
                            href={detailHasilUrl(item.packageId, item.id)}
                            className="font-semibold text-slate-800 transition-colors hover:text-[#1270A0]"
                          >
                            {item.packageTitle}
                          </Link>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                            <span className="font-mono uppercase">#{item.id.slice(0, 8)}</span>
                            {item.durationLabel ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 text-slate-500">
                                  <Clock3 className="size-3" aria-hidden="true" />
                                  {item.durationLabel}
                                </span>
                              </>
                            ) : null}
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="px-2.5 py-3.5 text-right">
                        <ScoreCell
                          score={item.skorTwk}
                          threshold={SKD_TRAINING_THRESHOLDS.twk}
                        />
                      </TableCell>

                      <TableCell className="px-2.5 py-3.5 text-right">
                        <ScoreCell
                          score={item.skorTiu}
                          threshold={SKD_TRAINING_THRESHOLDS.tiu}
                        />
                      </TableCell>

                      <TableCell className="px-2.5 py-3.5 text-right">
                        <ScoreCell
                          score={item.skorTkp}
                          threshold={SKD_TRAINING_THRESHOLDS.tkp}
                        />
                      </TableCell>

                      <TableCell className="px-3 py-3.5 text-right">
                        <span className="inline-flex items-baseline gap-1 rounded-lg border border-sky-100 bg-[#F7FBFE] px-2 py-1 font-mono text-sm font-bold tabular-nums text-slate-800">
                          {item.totalSkor}
                          <span className="text-[10px] font-medium text-slate-400">/550</span>
                        </span>
                      </TableCell>

                      <TableCell className="px-3 py-3.5">
                        <StatusBadge isLolos={item.isLolos} />
                      </TableCell>

                      <TableCell className="whitespace-nowrap px-3 py-3.5 text-right text-xs tabular-nums text-slate-500">
                        {formatRiwayatDate(item.endTimeIso)}
                      </TableCell>

                      <TableCell className="py-3.5 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="h-8 rounded-lg border-sky-200 bg-white px-2.5 text-xs font-semibold text-[#1270A0] hover:bg-[#269DD8]/8 hover:text-[#1270A0]"
                          >
                            <Link href={detailHasilUrl(item.packageId, item.id)}>
                              Analisis
                              <ChevronRight className="ml-0.5 size-3.5" aria-hidden="true" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className="h-8 rounded-lg px-2 text-xs font-semibold text-slate-600 hover:bg-[#269DD8]/10 hover:text-[#1270A0]"
                          >
                            <Link href={pembahasanUrl(item.packageId, item.id)}>
                              Pembahasan
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* ── PAGINATION BAR ── */}
          {totalPages > 1 ? (
            <nav
              aria-label="Navigasi halaman riwayat"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-white px-4 py-3 shadow-[0_10px_28px_-22px_rgba(18,112,160,0.2)] sm:px-5"
            >
              <p className="text-xs font-medium text-slate-500">
                Menampilkan <strong className="font-semibold text-slate-700">{rangeStart}–{rangeEnd}</strong> dari{" "}
                <strong className="font-semibold text-slate-700">{filtered.length}</strong> sesi
              </p>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(safePage - 1)}
                  disabled={safePage <= 1}
                  aria-label="Halaman sebelumnya"
                  className="h-8 gap-1 rounded-lg border-sky-200 bg-white px-2.5 text-xs font-semibold text-[#1270A0] hover:bg-[#269DD8]/8 hover:text-[#1270A0] disabled:opacity-45"
                >
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Sebelumnya</span>
                </Button>

                <span className="px-2 text-xs font-semibold tabular-nums text-slate-600">
                  Hal. {safePage} / {totalPages}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(safePage + 1)}
                  disabled={safePage >= totalPages}
                  aria-label="Halaman berikutnya"
                  className="h-8 gap-1 rounded-lg border-sky-200 bg-white px-2.5 text-xs font-semibold text-[#1270A0] hover:bg-[#269DD8]/8 hover:text-[#1270A0] disabled:opacity-45"
                >
                  <span className="hidden sm:inline">Berikutnya</span>
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}
