/**
 * app/(auth)/login/page.tsx
 */

import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LoginForm } from "@/components/auth/login-form";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { appOrigin } from "@/lib/app-url";

// ==========================================
// KONSTANTA & KONFIGURASI
// ==========================================
const APP_CONFIG = {
  name: "ASNPedia",
  title: "Selamat datang kembali",
  subtitle: "Masuk untuk melanjutkan latihan SKD kamu.",
} as const;

const ROUTES = {
  dashboard: "/dashboard",
  register: "/register",
} as const;

const AUTH_BENEFITS = [
  "Kerjakan sesi latihan berbatas waktu",
  "Tinjau ringkasan skor per kategori",
  "Pelajari pembahasan setelah sesi",
] as const;

const ERROR_MESSAGES: Record<string, string> = {
  CredentialsSignin: "Email atau kata sandi salah. Coba lagi.",
  SessionExpired: "Sesi kamu telah berakhir. Silakan masuk kembali.",
  OAuthAccountNotLinked: "Email ini sudah terdaftar dengan metode lain.",
  Default: "Terjadi kesalahan. Silakan coba lagi.",
};
const googleOAuthEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

export const metadata: Metadata = {
  title: "Masuk",
  description: `Masuk ke akun ${APP_CONFIG.name} kamu untuk mengakses tryout SKD CPNS.`,
};

// ==========================================
// TIPE PROPS
// ==========================================
interface LoginPageProps {
  searchParams: Promise<{
    callbackUrl?: string;
    error?: string;
  }>;
}

// ==========================================
// KOMPONEN UTAMA
// ==========================================
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { callbackUrl, error } = await searchParams;

  let safeCallbackUrl: string = ROUTES.dashboard;
  if (callbackUrl) {
    try {
      const destination = new URL(callbackUrl, appOrigin);
      if (destination.origin === appOrigin) {
        safeCallbackUrl = `${destination.pathname}${destination.search}${destination.hash}`;
      }
    } catch {
      // Invalid destinations stay on the dashboard.
    }
  }

  // Whitelist pesan error
  const errorMessage = error
    ? (ERROR_MESSAGES[error] ?? ERROR_MESSAGES.Default)
    : null;

  return (
    <AuthPageShell
      sideTitle="Lanjutkan latihanmu dengan lebih terarah."
      sideDescription="Latihan berbatas waktu, ringkasan skor per kategori, dan pembahasan soal tersedia dalam satu tempat."
      benefits={AUTH_BENEFITS}
      title={APP_CONFIG.title}
      subtitle={APP_CONFIG.subtitle}
    >
      {/* Pesan Error: Menggunakan komponen Alert standar shadcn */}
      {errorMessage && (
        <Alert variant="destructive" className="mt-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      {/* Auth Components */}
      <div className="mt-6">
        <OAuthButtons mode="login" callbackUrl="/auth/continue" enabled={googleOAuthEnabled} />
      </div>

      {googleOAuthEnabled && (
        <div className="my-5 flex items-center gap-3">
          <Separator className="flex-1 bg-slate-200" />
          <span className="whitespace-nowrap text-xs font-medium text-slate-400">atau masuk dengan email</span>
          <Separator className="flex-1 bg-slate-200" />
        </div>
      )}

      <LoginForm callbackUrl={safeCallbackUrl} />

      <p className="mt-6 text-center text-sm text-slate-500">
        Belum punya akun?{" "}
        <Link
          href={ROUTES.register}
          className="font-semibold text-[#269DD8] underline-offset-4 transition-colors hover:text-[#1270A0] hover:underline"
        >
          Daftar gratis
        </Link>
      </p>
    </AuthPageShell>
  );
}
