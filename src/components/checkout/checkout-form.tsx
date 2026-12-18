"use client";

/**
 * components/checkout/checkout-form.tsx
 * 
 * Komponen Client Gabungan: Penanganan Pilihan Metode Pembayaran,
 * Validasi Form Invoice, dan Integrasi Gateway Popup Midtrans Snap.
 */

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ShieldCheck, QrCode, CreditCard, Wallet } from "lucide-react";

// ==========================================
// KONSTANTA & KONFIGURASI (Bebas Hardcode)
// ==========================================
type PaymentMethod = "qris" | "transfer" | "ewallet";

const API_ROUTES = {
  paymentEndpoint: "/api/payment",
  termsAndConditions: "/syarat-ketentuan",
  privacyPolicy: "/kebijakan-privasi",
  confirmationRedirect: (volId: number, orderId: string) => `/checkout/${volId}/konfirmasi?orderId=${orderId}`,
} as const;

const PAYMENT_METHODS: { key: PaymentMethod; label: string; icon: React.ElementType }[] = [
  { key: "qris",     label: "QRIS",         icon: QrCode     },
  { key: "transfer", label: "Transfer Bank", icon: CreditCard },
  { key: "ewallet",  label: "E-Wallet",      icon: Wallet     },
];

const SAFE_ERRORS: Record<string, string> = {
  UNAUTHORIZED:   "Kamu harus login terlebih dahulu.",
  ALREADY_OWNED:  "Kamu sudah memiliki volume ini.",
  INVALID_VOLUME: "Volume tidak valid.",
  PAYMENT_FAILED: "Pembayaran gagal. Coba lagi.",
  FREE_PACKAGE: "Paket ini tidak memerlukan pembayaran.",
  PACKAGE_UNAVAILABLE: "Paket ini belum memiliki soal yang dapat diakses.",
  INVALID_PHONE:  "Nomor HP tidak valid.",
  TOO_MANY_REQUESTS: "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.",
  SERVICE_UNAVAILABLE: "Layanan pembayaran sedang tidak tersedia. Coba lagi beberapa saat.",
  PAYMENT_IN_PROGRESS: "Pembayaran sebelumnya sedang disiapkan. Tunggu sebentar lalu coba lagi.",
  PAYMENT_STATUS_UNAVAILABLE: "Status pembayaran belum bisa dipastikan. Coba lagi beberapa saat.",
  PAYMENT_RECONCILIATION_REQUIRED: "Ada beberapa order pembayaran yang perlu diselesaikan. Muat ulang beberapa menit lagi.",
  PAYMENT_REVIEW_REQUIRED: "Pembayaran sedang ditinjau. Hubungi bantuan dengan menyertakan ID pesanan.",
};

const TEXT_CONTENT = {
  paymentSectionTitle: "Metode Pembayaran",
  invoiceSectionTitle: "Data untuk Invoice",
  labelName: "Nama Lengkap",
  placeholderName: "Budi Santoso",
  labelEmail: "Email",
  placeholderEmail: "nama@email.com",
  labelPhone: "Nomor HP",
  phoneOptionalHint: "(opsional, untuk notifikasi WhatsApp)",
  placeholderPhone: "08123456789",
  btnProcessing: "Memproses...",
  btnLoadingPayment: "Memuat pembayaran...",
  btnPayPrefix: "Bayar",
  termsAgreementPrefix: "Dengan menekan tombol ini, kamu menyetujui",
  termsLinkText: "Syarat & Ketentuan",
  termsAgreementSuffix: "ASNPedia.",
  fallbackError: "Terjadi kesalahan. Coba beberapa saat lagi.",
  networkError: "Terjadi kesalahan jaringan. Periksa koneksi kamu.",
  midtransError: "Pembayaran gagal. Coba lagi.",
  paymentUnavailable: "Pembayaran belum dikonfigurasi. Silakan hubungi bantuan.",
  validationName: "Nama minimal 2 karakter.",
  validationEmail: "Format email tidak valid.",
  validationPhone: "Format nomor HP tidak valid. Contoh: 08123456789",
} as const;

interface CheckoutFormProps {
  volumeId: number;
  total: number;
  customerName: string;
  customerEmail: string;
  midtransClientKey: string;
  midtransIsProduction: boolean;
}

// ==========================================
// UTALITAS VALIDASI FORMULIR
// ==========================================
function validateFields(name: string, email: string, phone: string) {
  const errors: Record<string, string> = {};
  if (name.trim().length < 2) errors.name = TEXT_CONTENT.validationName;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = TEXT_CONTENT.validationEmail;
  if (phone && !/^(\+62|08)\d{8,12}$/.test(phone)) errors.phone = TEXT_CONTENT.validationPhone;
  return errors;
}

// ==========================================
// KOMPONEN UTAMA
// ==========================================
export function CheckoutForm({
  volumeId,
  total,
  customerName,
  customerEmail,
  midtransClientKey,
  midtransIsProduction,
}: CheckoutFormProps) {
  const router = useRouter();
  const nameRef = useRef<HTMLInputElement>(null);

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>("qris");
  const [isLoading, setIsLoading]           = useState(false);
  const [isSnapReady, setIsSnapReady]       = useState(false);
  const [error, setError]                   = useState<string | null>(null);
  const [fieldErrors, setFieldErrors]       = useState<Record<string, string>>({});

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setFieldErrors({});

    const snap = window.snap;
    if (!isSnapReady || !snap) {
      setError(TEXT_CONTENT.paymentUnavailable);
      return;
    }

    const name  = formData.get("name")  as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;

    const errors = validateFields(name, email, phone);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    let keepLoadingWhileSnapIsOpen = false;

    try {
      const res = await fetch(API_ROUTES.paymentEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          volumeId,
          paymentMethod: selectedMethod,
          name,
          email,
          phone,
        }),
      });

      const result = await res.json();

      if (!res.ok || result.error) {
        if (result.error === "PAYMENT_UNAVAILABLE") {
          setError(TEXT_CONTENT.paymentUnavailable);
          return;
        }
        setError(SAFE_ERRORS[result.error] ?? TEXT_CONTENT.fallbackError);
        return;
      }

      // Integrasi Pemicu Jendela Popup Midtrans Snap SDK
      if (result.snapToken) {
        snap.pay(result.snapToken, {
          onSuccess: () => {
            setIsLoading(false);
            router.push(API_ROUTES.confirmationRedirect(volumeId, result.orderId));
          },
          onPending: () => {
            setIsLoading(false);
            router.push(API_ROUTES.confirmationRedirect(volumeId, result.orderId));
          },
          onError:   () => {
            setError(TEXT_CONTENT.midtransError);
            setIsLoading(false);
          },
          onClose:   () => setIsLoading(false),
        });
        keepLoadingWhileSnapIsOpen = true;
        return;
      }

      setError(TEXT_CONTENT.paymentUnavailable);
    } catch {
      setError(TEXT_CONTENT.networkError);
    } finally {
      if (!keepLoadingWhileSnapIsOpen) setIsLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {midtransClientKey && (
        <Script
          src={midtransIsProduction
            ? "https://app.midtrans.com/snap/snap.js"
            : "https://app.sandbox.midtrans.com/snap/snap.js"}
          data-client-key={midtransClientKey}
          strategy="afterInteractive"
          onReady={() => setIsSnapReady(true)}
          onError={() => {
            setIsSnapReady(false);
            setError(TEXT_CONTENT.paymentUnavailable);
          }}
        />
      )}

      {/* SEKSI PILIHAN KARTU METODE PEMBAYARAN */}
      <Card className="gap-0 rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
        <CardContent className="space-y-3.5 p-5 sm:p-6">
          <h2 className="text-sm font-bold text-slate-800">
            {TEXT_CONTENT.paymentSectionTitle}
          </h2>
          <div
            className="grid grid-cols-3 gap-2.5 sm:gap-3"
            role="radiogroup"
            aria-label="Pilih metode pembayaran"
          >
            {PAYMENT_METHODS.map(({ key, label, icon: Icon }) => {
              const isActive = selectedMethod === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  disabled={isLoading}
                  onClick={() => setSelectedMethod(key)}
                  className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border py-3.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#269DD8]
                    ${isActive
                      ? "border-[#269DD8] bg-[#269DD8]/10 text-[#1270A0] ring-1 ring-[#269DD8]/25"
                      : "border-sky-100 bg-[#F7FBFE] text-slate-600 hover:border-sky-200 hover:bg-white"
                    }`}
                >
                  <Icon className={`size-5 ${isActive ? "text-[#269DD8]" : "text-slate-400"}`} aria-hidden />
                  {label}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* SEKSI SUBMIT DATA DIRI INVOICE */}
      <Card className="gap-0 rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
        <CardContent className="p-5 sm:p-6">
          <h2 className="mb-4 text-sm font-bold text-slate-800">
            {TEXT_CONTENT.invoiceSectionTitle}
          </h2>

          <form action={handleSubmit} className="space-y-4" noValidate>

            {/* Input Komponen: Nama */}
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-semibold text-slate-700">{TEXT_CONTENT.labelName}</Label>
              <Input
                ref={nameRef}
                id="name"
                name="name"
                placeholder={TEXT_CONTENT.placeholderName}
                defaultValue={customerName}
                autoComplete="name"
                required
                disabled={isLoading}
                aria-describedby={fieldErrors.name ? "name-error" : undefined}
                className={`h-10 rounded-xl border-sky-100 bg-[#F7FBFE] text-sm shadow-none focus-visible:border-[#269DD8] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#269DD8]/20 ${fieldErrors.name ? "border-rose-400 focus-visible:ring-rose-400" : ""}`}
              />
              {fieldErrors.name && (
                <p id="name-error" role="alert" className="text-xs font-medium text-rose-600">{fieldErrors.name}</p>
              )}
            </div>

            {/* Input Komponen: Email */}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-semibold text-slate-700">{TEXT_CONTENT.labelEmail}</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder={TEXT_CONTENT.placeholderEmail}
                defaultValue={customerEmail}
                autoComplete="email"
                required
                disabled={isLoading}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                className={`h-10 rounded-xl border-sky-100 bg-[#F7FBFE] text-sm shadow-none focus-visible:border-[#269DD8] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#269DD8]/20 ${fieldErrors.email ? "border-rose-400 focus-visible:ring-rose-400" : ""}`}
              />
              {fieldErrors.email && (
                <p id="email-error" role="alert" className="text-xs font-medium text-rose-600">{fieldErrors.email}</p>
              )}
            </div>

            {/* Input Komponen: Nomor HP */}
            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-xs font-semibold text-slate-700">
                {TEXT_CONTENT.labelPhone}{" "}
                <span className="text-xs font-normal text-slate-400">{TEXT_CONTENT.phoneOptionalHint}</span>
              </Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder={TEXT_CONTENT.placeholderPhone}
                autoComplete="tel"
                disabled={isLoading}
                aria-describedby={fieldErrors.phone ? "phone-error" : undefined}
                className={`h-10 rounded-xl border-sky-100 bg-[#F7FBFE] text-sm shadow-none focus-visible:border-[#269DD8] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#269DD8]/20 ${fieldErrors.phone ? "border-rose-400 focus-visible:ring-rose-400" : ""}`}
              />
              {fieldErrors.phone && (
                <p id="phone-error" role="alert" className="text-xs font-medium text-rose-600">{fieldErrors.phone}</p>
              )}
            </div>

            {/* Blok Tampilan Peringatan Error Global */}
            {(error || !midtransClientKey) && (
              <div
                role="alert"
                aria-live="assertive"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 sm:text-sm"
              >
                {error ?? TEXT_CONTENT.paymentUnavailable}
              </div>
            )}

            {/* Tombol Eksekusi Aksi Transaksi Utama */}
            <Button
              type="submit"
              disabled={isLoading || !midtransClientKey || !isSnapReady}
              aria-busy={isLoading || (Boolean(midtransClientKey) && !isSnapReady)}
              className="h-11 w-full cursor-pointer gap-2 rounded-xl bg-[#269DD8] text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#1A8CC8] active:bg-[#1270A0]"
            >
              {isLoading || (Boolean(midtransClientKey) && !isSnapReady) ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  {isLoading ? TEXT_CONTENT.btnProcessing : TEXT_CONTENT.btnLoadingPayment}
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" aria-hidden />
                  {TEXT_CONTENT.btnPayPrefix} {total.toLocaleString("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 })}
                </>
              )}
            </Button>

            {/* Teks Informasi Hukum / Persetujuan Aturan */}
            <p className="text-center text-xs leading-relaxed text-slate-400">
              {TEXT_CONTENT.termsAgreementPrefix}{" "}
              <Link
                href={API_ROUTES.termsAndConditions}
                className="underline underline-offset-2 transition-colors hover:text-slate-700"
              >
                {TEXT_CONTENT.termsLinkText}
              </Link>{" "}
              {TEXT_CONTENT.termsAgreementSuffix}{" "}
              <Link href={API_ROUTES.privacyPolicy} className="underline underline-offset-2 transition-colors hover:text-slate-700">
                Kebijakan Privasi
              </Link>.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// Deklarasi Type Global Objek Properti Midtrans Snap SDK Window
declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        options: {
          onSuccess: () => void;
          onPending: () => void;
          onError:   () => void;
          onClose:   () => void;
        }
      ) => void;
    };
  }
}
