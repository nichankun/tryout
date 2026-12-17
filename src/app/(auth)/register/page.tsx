/**
 * app/(auth)/register/page.tsx
 */

import type { Metadata } from "next";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { RegisterForm } from "@/components/auth/register-form";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { AuthPageShell } from "@/components/auth/auth-page-shell";

// ==========================================
// KONSTANTA & KONFIGURASI (Bebas Hardcode)
// ==========================================
const APP_CONFIG = {
  name: "ASNPedia",
} as const;

const ROUTES = {
  login: "/login",
  terms: "/syarat-ketentuan",
  privacy: "/kebijakan-privasi",
} as const;

const PAGE_CONTENT = {
  metaDesc: `Buat akun ${APP_CONFIG.name} gratis dan mulai persiapan CPNS kamu.`,
  title: "Buat akun baru",
  subtitle: "Buat akun gratis dan mulai dari paket latihan yang tersedia.",
  brandingTitle: "Mulai persiapan SKD dengan langkah yang terarah.",
  brandingDesc: "Buat akun untuk menyimpan sesi latihan, meninjau hasil, dan melanjutkan persiapanmu kapan saja.",
  separatorText: "atau daftar dengan email",
  loginPrompt: "Sudah punya akun?",
  loginLink: "Masuk di sini",
} as const;

const BENEFITS_DATA = [
  "Pilih paket sesuai fokus latihanmu",
  "Kerjakan sesi dengan batas waktu",
  "Tinjau hasil dan pembahasan setelah sesi",
] as const;
const googleOAuthEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

// ==========================================
// METADATA
// ==========================================
export const metadata: Metadata = {
  title: "Daftar",
  description: PAGE_CONTENT.metaDesc,
};

// ==========================================
// KOMPONEN UTAMA
// ==========================================
export default async function RegisterPage() {
  return (
    <AuthPageShell
      sideTitle={PAGE_CONTENT.brandingTitle}
      sideDescription={PAGE_CONTENT.brandingDesc}
      benefits={BENEFITS_DATA}
      title={PAGE_CONTENT.title}
      subtitle={PAGE_CONTENT.subtitle}
    >
      <div className="mt-6">
        <OAuthButtons mode="register" callbackUrl="/auth/continue" enabled={googleOAuthEnabled} />
      </div>

      {googleOAuthEnabled && (
        <div className="my-5 flex items-center gap-3">
          <Separator className="flex-1 bg-slate-200" />
          <span className="whitespace-nowrap text-xs font-medium text-slate-400">{PAGE_CONTENT.separatorText}</span>
          <Separator className="flex-1 bg-slate-200" />
        </div>
      )}

      <RegisterForm />

      <p className="mt-6 text-center text-sm text-slate-500">
        {PAGE_CONTENT.loginPrompt}{" "}
        <Link
          href={ROUTES.login}
          className="font-semibold text-[#269DD8] underline-offset-4 transition-colors hover:text-[#1270A0] hover:underline"
        >
          {PAGE_CONTENT.loginLink}
        </Link>
      </p>

      <p className="mt-5 text-center text-xs leading-5 text-slate-500">
        Dengan mendaftar, kamu menyetujui{" "}
        <Link href={ROUTES.terms} className="font-semibold text-[#269DD8] underline-offset-4 transition-colors hover:text-[#1270A0] hover:underline">
          Syarat & Ketentuan
        </Link>{" "}
        dan{" "}
        <Link href={ROUTES.privacy} className="font-semibold text-[#269DD8] underline-offset-4 transition-colors hover:text-[#1270A0] hover:underline">
          Kebijakan Privasi
        </Link>{" "}
        {APP_CONFIG.name}.
      </p>
    </AuthPageShell>
  );
}
