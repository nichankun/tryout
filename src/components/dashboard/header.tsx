import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";

interface DashboardHeaderProps {
  userName?: string;
  isAdmin?: boolean;
}

export function DashboardHeader({
  userName = "Pengguna",
  isAdmin = false,
}: DashboardHeaderProps) {
  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full shrink-0 border-b border-sky-100 bg-white/95 backdrop-blur supports-backdrop-filter:bg-white/85">
      <div className="flex h-14 items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link href="/dashboard" className="inline-flex items-center md:hidden" aria-label="ASNPedia, ringkasan dashboard">
            <BrandLogo markClassName="size-8 rounded-[9px]" textClassName="text-lg tracking-[-0.025em]" />
          </Link>
          <SidebarTrigger
            className="hidden size-9 shrink-0 rounded-xl text-slate-500 hover:bg-[#269DD8]/10 hover:text-[#1270A0] md:inline-flex"
            aria-label="Tampilkan atau sembunyikan navigasi"
            title="Tampilkan atau sembunyikan navigasi"
          />
          <span className="hidden text-xs font-semibold text-slate-500 md:inline">
            Ruang Peserta
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="hidden text-xs font-semibold text-slate-500 transition-colors hover:text-[#269DD8] md:inline-flex"
          >
            Beranda
          </Link>
          {isAdmin ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 rounded-xl border-sky-200 bg-white text-xs font-semibold text-[#1270A0] hover:bg-[#269DD8]/8 hover:text-[#1270A0]"
            >
              <Link href="/admin">
                <ShieldCheck className="size-3.5 text-[#269DD8]" aria-hidden="true" />
                <span>Panel Admin</span>
              </Link>
            </Button>
          ) : null}
          <Link
            href="/dashboard/profil"
            aria-label={`Profil ${userName}`}
            className="inline-flex size-8 items-center justify-center rounded-full bg-[#269DD8]/12 text-xs font-bold text-[#1270A0] transition-colors hover:bg-[#269DD8]/20 md:hidden"
          >
            {initials || "AP"}
          </Link>
        </div>
      </div>
    </header>
  );
}
