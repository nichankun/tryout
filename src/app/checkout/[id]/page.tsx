/**
 * app/checkout/[id]/page.tsx
 *
 * Async Server Component untuk memproses halaman peninjauan belanja (Checkout).
 * Dioptimalkan dengan Concurrent Data Fetching, Singleton Formatter, 
 * dan Relational Partial Query Drizzle untuk performa tingkat tinggi.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { questions, tryoutPackages, userAccess } from "@/db/database/schema";
import { eq, and, count } from "drizzle-orm";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Separator } from "@/components/ui/separator";
import { SERVICE_FEE } from "@/lib/constants/billing";
import { TIMER_CONFIG } from "@/types/tryout";
import { getDiscountPercentage } from "@/lib/pricing";
import { parsePositiveIntId } from "@/lib/validation";

// ==========================================
// KONSTANTA & KONFIGURASI
// ==========================================
const APP_CONFIG = {
  name: "ASNPedia",
  locale: "id-ID",
  currency: "IDR",
} as const;

const ROUTES = {
  loginRedirect: (id: number) => `/login?callbackUrl=/checkout/${id}`,
  tryoutDashboard: (id: number) => `/tryout/${id}`,
  packages: "/dashboard/paket",
} as const;

const TEXT_CONTENT = {
  metaTitleDefault: "Checkout",
  metaTitlePkg: (title: string) => `Checkout: ${title}`,
  metaTitleFallback: "Checkout Tryout",
  pageTitle: "Selesaikan Pembayaran",
  pageSubtitle: "Satu langkah lagi untuk mulai tryout kamu.",
  sectionDetail: "Detail Paket",
  sectionBenefits: "Yang kamu dapatkan:",
  summaryTitle: "Ringkasan Belanja",
  labelItemPrice: "Harga Paket",
  labelAdminFee: "Biaya Layanan",
  labelTotalPrice: "Total Pembayaran",
  footerDisclaimer:
    "Pembayaran aman & terenkripsi. Akses tryout terbuka otomatis setelah pembayaran berhasil.",
} as const;

interface CheckoutPageProps {
  params: Promise<{ id: string }>;
}

// OPTIMASI: Singleton Instance untuk Intl.NumberFormat 
// Mencegah pembuatan instance berulang kali yang memakan CPU Server
const currencyFormatter = new Intl.NumberFormat(APP_CONFIG.locale, {
  style: "currency",
  currency: APP_CONFIG.currency,
  minimumFractionDigits: 0,
});

function formatMataUang(amount: number): string {
  return currencyFormatter.format(amount);
}

// ==========================================
// GENERATE METADATA DYNAMIC
// ==========================================
export async function generateMetadata({
  params,
}: CheckoutPageProps): Promise<Metadata> {
  const { id } = await params;
  const volumeId = parsePositiveIntId(id);
  if (!volumeId) return { title: TEXT_CONTENT.metaTitleDefault };

  // OPTIMASI: Drizzle Relational Query untuk syntax lebih rapi dan seleksi parsial
  const pkg = await db.query.tryoutPackages.findFirst({
    where: eq(tryoutPackages.id, volumeId),
    columns: { title: true },
  });

  return {
    title: pkg
      ? TEXT_CONTENT.metaTitlePkg(pkg.title)
      : TEXT_CONTENT.metaTitleFallback,
  };
}

// ==========================================
// KOMPONEN UTAMA (SERVER COMPONENT)
// ==========================================
export default async function CheckoutPage({ params }: CheckoutPageProps) {
  // ── 1. PARALLEL RESOLUTION (Sesi & Params) ──
  const [resolvedParams, session] = await Promise.all([params, auth()]);
  
  const volumeId = parsePositiveIntId(resolvedParams.id);
  if (!volumeId) notFound();

  // ── 2. PROTEKSI SESI ──
  if (!session?.user?.id) redirect(ROUTES.loginRedirect(volumeId));

  // ── 3. PARALLEL DATA FETCHING (Kunci Performa Utama) ──
  // Menarik Data Paket sekaligus memeriksa Kepemilikan Akses secara bersamaan
  const [pkg, ownedAccess, questionCountResult] = await Promise.all([
    // Ambil Data Paket Tryout
    db.query.tryoutPackages.findFirst({
      where: and(
        eq(tryoutPackages.id, volumeId),
        eq(tryoutPackages.isActive, true)
      ),
      columns: { title: true, description: true, price: true, originalPrice: true }, // Partial Select
    }),
    
    // Cek Akses Kepemilikan User
    db.query.userAccess.findFirst({
      where: and(
        eq(userAccess.userId, session.user.id),
        eq(userAccess.packageId, volumeId)
      ),
      columns: { id: true }, // Cukup ambil ID untuk cek eksistensi
    }),
    db.select({ total: count() }).from(questions).where(eq(questions.packageId, volumeId)),
  ]);

  // Jika paket tidak ada atau tidak aktif
  if (!pkg) notFound();
  const questionCount = questionCountResult[0]?.total ?? 0;
  if (questionCount === 0) notFound();

  // ── 4. PENCEGAHAN PEMBELIAN GANDA ──
  // Jika sudah punya akses, lewati checkout dan langsung ke ruang ujian
  if (ownedAccess) redirect(ROUTES.tryoutDashboard(volumeId));

  // ── 5. REDIRECT OTOMATIS JIKA PAKET GRATIS ──
  if (pkg.price === 0) {
    try {
      await db
        .insert(userAccess)
        .values({ userId: session.user.id, packageId: volumeId })
        .onConflictDoNothing();
    } catch (err) {
      console.error(`[Checkout Error] Gagal memberikan akses gratis. User: ${session.user.id}, Vol: ${volumeId}`, err);
    }
    // Wajib di luar try-catch karena redirect melemparkan error (Next.js logic)
    redirect(ROUTES.tryoutDashboard(volumeId));
  }

  // ── 6. KALKULASI TOTAL BIAYA ──
  const totalPembayaran = pkg.price + SERVICE_FEE;
  const discountPercentage = getDiscountPercentage(pkg.price, pkg.originalPrice);
  const benefits = [
    `${questionCount} soal latihan SKD (TWK, TIU, TKP)`,
    `Sesi latihan dengan batas waktu ${Math.round(TIMER_CONFIG.durationSeconds / 60)} menit`,
    "Nilai dihitung otomatis berdasarkan jawaban yang tersimpan",
    "Pembahasan untuk meninjau jawaban setelah sesi selesai",
  ];

  return (
    <div className="min-h-screen bg-[#F4F9FD] px-4 py-6 text-slate-800 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-4xl space-y-5">

        {/* BAR NAVIGASI ATAS */}
        <div className="space-y-3">
          <Link
            href={ROUTES.packages}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-[#1270A0]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Kembali ke Paket Tryout
          </Link>
          <h1 className="text-lg font-semibold tracking-[-0.015em] text-slate-800 sm:text-xl">
            {TEXT_CONTENT.pageTitle}
          </h1>
        </div>

        {/* LAYOUT GRID UTAMA HALAMAN CHECKOUT */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-5">

          {/* SISI KIRI: PANEL DETAIL PAKET & KOMPONEN FORMULIR TRANSAKSI */}
          <div className="space-y-5 md:col-span-3">
            <Card className="gap-0 rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
              <CardContent className="space-y-5 p-5 sm:p-6">
                <div>
                  <h2 className="mb-2.5 text-sm font-bold text-slate-800">
                    {TEXT_CONTENT.sectionDetail}
                  </h2>
                  <div className="rounded-xl border border-sky-100 bg-[#F7FBFE] p-4">
                    <p className="text-sm font-bold text-[#1270A0]">{pkg.title}</p>
                    {pkg.description && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        {pkg.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {TEXT_CONTENT.sectionBenefits}
                  </h3>
                  <ul className="space-y-2">
                    {benefits.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-start gap-2.5 text-sm text-slate-600"
                      >
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal-600" aria-hidden="true" />
                        <span className="leading-relaxed">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Komponen Client untuk Penanganan SDK Gateway Pembayaran */}
            <CheckoutForm
              volumeId={volumeId}
              total={totalPembayaran}
              customerName={session.user.name ?? ""}
              customerEmail={session.user.email ?? ""}
              midtransClientKey={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? ""}
              midtransIsProduction={process.env.MIDTRANS_IS_PRODUCTION === "true"}
            />
          </div>

          {/* SISI KANAN: RINGKASAN REKAPITULASI BIAYA BELANJA */}
          <div className="md:col-span-2">
            <Card className="sticky top-6 gap-0 rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
              <CardContent className="space-y-4 p-5 sm:p-6">
                <h2 className="text-sm font-bold text-slate-800">
                  {TEXT_CONTENT.summaryTitle}
                </h2>
                <div className="space-y-2.5 text-sm">
                  {discountPercentage !== null && pkg.originalPrice !== null ? (
                    <>
                      <div className="flex justify-between text-slate-500">
                        <span>Harga normal</span>
                        <s className="tabular-nums">{formatMataUang(pkg.originalPrice)}</s>
                      </div>
                      <div className="flex justify-between font-medium text-slate-700">
                        <span>Harga promo</span>
                        <span className="tabular-nums">{formatMataUang(pkg.price)}</span>
                      </div>
                      <div className="flex justify-between text-rose-600">
                        <span>Potongan ({discountPercentage}%)</span>
                        <span className="tabular-nums">−{formatMataUang(pkg.originalPrice - pkg.price)}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between text-slate-500">
                      <span>{TEXT_CONTENT.labelItemPrice}</span>
                      <span className="font-medium tabular-nums text-slate-700">{formatMataUang(pkg.price)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-500">
                    <span>{TEXT_CONTENT.labelAdminFee}</span>
                    <span className="font-medium tabular-nums text-slate-700">{formatMataUang(SERVICE_FEE)}</span>
                  </div>
                  <Separator className="bg-sky-100" />
                  <div className="flex items-baseline justify-between pt-0.5">
                    <span className="text-sm font-bold text-slate-800">{TEXT_CONTENT.labelTotalPrice}</span>
                    <span className="font-mono text-lg font-bold tabular-nums text-[#1270A0]">
                      {formatMataUang(totalPembayaran)}
                    </span>
                  </div>
                </div>
                <p className="text-center text-xs leading-relaxed text-slate-400">
                  {TEXT_CONTENT.footerDisclaimer}
                </p>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}
