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
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, ChevronLeft } from "lucide-react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Separator } from "@/components/ui/separator";
import { SERVICE_FEE } from "@/lib/constants/billing";
import { TIMER_CONFIG } from "@/types/tryout";
import { getDiscountPercentage } from "@/lib/pricing";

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
  dashboard: "/dashboard",
} as const;

const TEXT_CONTENT = {
  metaTitleDefault: `Checkout — ${APP_CONFIG.name}`,
  metaTitlePkg: (title: string) => `Checkout: ${title} — ${APP_CONFIG.name}`,
  metaTitleFallback: (id: string) => `Checkout Tryout Vol. ${id} — ${APP_CONFIG.name}`,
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
  const volumeId = parseInt(id, 10);
  if (isNaN(volumeId)) return { title: TEXT_CONTENT.metaTitleDefault };

  // OPTIMASI: Drizzle Relational Query untuk syntax lebih rapi dan seleksi parsial
  const pkg = await db.query.tryoutPackages.findFirst({
    where: eq(tryoutPackages.id, volumeId),
    columns: { title: true },
  });

  return {
    title: pkg
      ? TEXT_CONTENT.metaTitlePkg(pkg.title)
      : TEXT_CONTENT.metaTitleFallback(id),
  };
}

// ==========================================
// KOMPONEN UTAMA (SERVER COMPONENT)
// ==========================================
export default async function CheckoutPage({ params }: CheckoutPageProps) {
  // ── 1. PARALLEL RESOLUTION (Sesi & Params) ──
  const [resolvedParams, session] = await Promise.all([params, auth()]);
  
  const volumeId = parseInt(resolvedParams.id, 10);
  if (isNaN(volumeId) || volumeId < 1) notFound();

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
    <div className="min-h-screen bg-background text-foreground py-10 px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* BAR UTAMA NAVIGASI ATAS */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="rounded-full text-muted-foreground hover:text-foreground"
          >
            <Link href={ROUTES.dashboard} aria-label="Kembali ke dashboard">
              <ChevronLeft className="w-5 h-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {TEXT_CONTENT.pageTitle}
            </h1>
            <p className="text-sm text-muted-foreground">
              {TEXT_CONTENT.pageSubtitle}
            </p>
          </div>
        </div>

        {/* LAYOUT GRID UTAMA HALAMAN CHECKOUT */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">

          {/* SISI KIRI: PANEL DETAIL PAKET & KOMPONEN FORMULIR TRANSAKSI */}
          <div className="md:col-span-3 space-y-6">
            <Card className="rounded-2xl border-border bg-card shadow-sm">
              <CardContent className="p-6 space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-foreground mb-2">
                    {TEXT_CONTENT.sectionDetail}
                  </h2>
                  <div className="bg-purple-50 p-4 rounded-xl border border-purple-200">
                    <p className="font-semibold text-primary">{pkg.title}</p>
                    {pkg.description && (
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        {pkg.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-foreground/90">
                    {TEXT_CONTENT.sectionBenefits}
                  </h3>
                  <ul className="space-y-2">
                    {benefits.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-start gap-3 text-sm text-muted-foreground"
                      >
                        <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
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
            <Card className="rounded-2xl border-border bg-card shadow-sm sticky top-8">
              <CardContent className="p-6 space-y-4">
                <h2 className="text-lg font-bold text-foreground">
                  {TEXT_CONTENT.summaryTitle}
                </h2>
                <div className="space-y-3 text-sm">
                  {discountPercentage !== null && pkg.originalPrice !== null ? (
                    <>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Harga normal</span>
                        <s>{formatMataUang(pkg.originalPrice)}</s>
                      </div>
                      <div className="flex justify-between font-semibold text-foreground">
                        <span>Harga promo</span>
                        <span>{formatMataUang(pkg.price)}</span>
                      </div>
                      <div className="flex justify-between text-rose-700">
                        <span>Potongan ({discountPercentage}%)</span>
                        <span>−{formatMataUang(pkg.originalPrice - pkg.price)}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between text-muted-foreground">
                      <span>{TEXT_CONTENT.labelItemPrice}</span>
                      <span>{formatMataUang(pkg.price)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>{TEXT_CONTENT.labelAdminFee}</span>
                    <span>{formatMataUang(SERVICE_FEE)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-base text-foreground">
                    <span>{TEXT_CONTENT.labelTotalPrice}</span>
                    <span className="text-primary font-black">
                      {formatMataUang(totalPembayaran)}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-center text-muted-foreground/60 leading-relaxed italic">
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
