import type { ReactNode } from "react";
import Link from "next/link";
import { AuthSidePanel } from "@/components/auth/auth-side-panel";
import { BrandLogo } from "@/components/brand/brand-logo";

interface AuthPageShellProps {
  sideTitle: string;
  sideDescription: string;
  benefits: readonly string[];
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthPageShell({
  sideTitle,
  sideDescription,
  benefits,
  title,
  subtitle,
  children,
}: AuthPageShellProps) {
  return (
    <main className="min-h-screen bg-[#F4F9FD] lg:grid lg:grid-cols-2">
      <AuthSidePanel
        title={sideTitle}
        description={sideDescription}
        benefits={benefits}
      />

      <section className="flex min-h-screen items-center justify-center bg-[#F4F9FD] px-4 py-8 sm:px-8 lg:px-10">
        <div className="w-full max-w-[420px] rounded-2xl border border-sky-100 bg-white p-6 shadow-[0_20px_50px_-24px_rgba(18,112,160,0.18)] sm:p-8">
          <Link href="/" className="mb-7 inline-flex items-center gap-2.5 lg:hidden" aria-label="ASNPedia, beranda">
            <BrandLogo markClassName="size-9" textClassName="text-lg tracking-[-0.025em]" />
          </Link>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-[-0.025em] text-slate-800 sm:text-[1.6rem]">
              {title}
            </h1>
            <p className="text-sm leading-6 text-slate-500">
              {subtitle}
            </p>
          </div>

          {children}
        </div>
      </section>
    </main>
  );
}
