import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  FileText,
  HelpCircle,
  LogOut,
  ReceiptText,
  Shield,
} from "lucide-react";
import { auth } from "@/auth";
import { ProfileIdentityCard } from "@/components/dashboard/profile-identity-card";
import { ProfileSecurityCard } from "@/components/dashboard/profile-security-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { logoutAction } from "@/lib/actions/auth";
import { formatIdr } from "@/lib/pricing";
import { getProfilePageData, type ProfileOrderItem } from "@/lib/profile-data";
import { formatRiwayatDate } from "@/lib/riwayat-utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil",
  description: "Kelola akun, ringkasan latihan, keamanan, dan riwayat pembelian ASNPedia.",
};

const ORDER_STATUS_META: Record<
  ProfileOrderItem["status"],
  { label: string; badgeClass: string }
> = {
  paid: { label: "Lunas", badgeClass: "bg-teal-50 text-teal-700" },
  pending: { label: "Menunggu", badgeClass: "bg-amber-50 text-amber-700" },
  partially_refunded: { label: "Refund sebagian", badgeClass: "bg-amber-50 text-amber-700" },
  refunded: { label: "Dikembalikan", badgeClass: "bg-slate-100 text-slate-600" },
  disputed: { label: "Ditinjau", badgeClass: "bg-amber-50 text-amber-700" },
  failed: { label: "Gagal", badgeClass: "bg-red-50 text-red-600" },
};

const supportLinks = [
  { href: "/bantuan", label: "Pusat Bantuan", icon: HelpCircle },
  { href: "/syarat-ketentuan", label: "Syarat & Ketentuan", icon: FileText },
  { href: "/kebijakan-privasi", label: "Kebijakan Privasi", icon: Shield },
] as const;

export default async function DashboardProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/dashboard/profil");

  const profile = await getProfilePageData(session.user.id);
  if (!profile) redirect("/login");

  const loginMethodLabel =
    profile.authProviders.hasGoogle && profile.authProviders.hasPassword
      ? "Google & kata sandi"
      : profile.authProviders.hasGoogle
        ? "Masuk via Google"
        : profile.authProviders.hasPassword
          ? "Email & kata sandi"
          : "Akun terdaftar";

  return (
    <div className="min-h-full bg-[#F4F9FD]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <header>
          <h1 className="text-lg font-semibold tracking-[-0.015em] text-slate-800 sm:text-xl">
            Profil
          </h1>
        </header>

        <ProfileIdentityCard
          initialName={profile.user.name}
          email={profile.user.email}
          image={profile.user.image}
          role={profile.user.role}
          emailVerified={profile.user.emailVerified}
          joinedAtIso={profile.user.createdAtIso}
          loginMethodLabel={loginMethodLabel}
          stats={profile.stats}
        />

        <section
          className="grid items-start gap-5 lg:grid-cols-[1.35fr_0.95fr]"
          aria-label="Transaksi dan pengaturan akun"
        >
          <Card className="gap-0 rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-sky-100/80 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#269DD8]/10 text-[#269DD8]">
                  <ReceiptText className="size-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <CardTitle className="text-sm font-bold tracking-tight text-slate-800 sm:text-base">
                    Riwayat Pembelian
                  </CardTitle>
                  <p className="text-xs text-slate-500">
                    Catatan pembayaran paket tryout akunmu
                  </p>
                </div>
              </div>

              {profile.recentOrders.length > 0 ? (
                <span className="shrink-0 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1270A0]">
                  {profile.recentOrders.length} terbaru
                </span>
              ) : null}
            </CardHeader>

            <CardContent className="p-0">
              {profile.recentOrders.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[#269DD8]/10 text-[#269DD8]">
                    <ReceiptText className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-slate-800">
                    Belum ada transaksi
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
                    Riwayat pembelian dan status pembayaran paket tryout akan muncul di sini.
                  </p>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="mt-4 h-9 rounded-xl border-sky-200 bg-white px-4 text-xs font-semibold text-[#1270A0] hover:bg-[#269DD8]/8 hover:text-[#1270A0]"
                  >
                    <Link href="/dashboard/paket">
                      Lihat paket tryout
                      <ArrowRight className="ml-1.5 size-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <>
                  <ul className="divide-y divide-sky-100/80">
                    {profile.recentOrders.map((order) => {
                      const statusMeta = ORDER_STATUS_META[order.status];
                      return (
                        <li key={order.id}>
                          <Link
                            href={`/checkout/${order.packageId}/konfirmasi?orderId=${encodeURIComponent(order.id)}`}
                            className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#F7FBFE]"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="truncate text-sm font-semibold text-slate-800">
                                  {order.packageTitle}
                                </span>
                                <span
                                  className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusMeta.badgeClass}`}
                                >
                                  {statusMeta.label}
                                </span>
                              </div>
                              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                                <span>{formatRiwayatDate(order.createdAtIso)}</span>
                                {order.paymentMethod ? (
                                  <>
                                    <span aria-hidden="true" className="text-slate-300">·</span>
                                    <span className="uppercase">{order.paymentMethod}</span>
                                  </>
                                ) : null}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-2.5">
                              <span className="font-mono text-sm font-bold tabular-nums text-slate-800">
                                {order.amount === 0 ? "Gratis" : formatIdr(order.amount)}
                              </span>
                              <ChevronRight className="size-4 text-slate-400" aria-hidden="true" />
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="flex items-center justify-between gap-3 border-t border-sky-100/80 bg-[#F7FBFE]/60 px-5 py-3 text-xs">
                    <span className="text-slate-500">Klik transaksi untuk melihat detail statusnya</span>
                    <Link
                      href="/dashboard/paket"
                      className="inline-flex shrink-0 items-center font-semibold text-[#1270A0] transition-colors hover:text-[#269DD8]"
                    >
                      Lihat paket
                      <ArrowRight className="ml-1 size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <div className="space-y-5">
            <ProfileSecurityCard
              hasGoogle={profile.authProviders.hasGoogle}
              hasPassword={profile.authProviders.hasPassword}
              email={profile.user.email}
            />

            <Card className="gap-0 overflow-hidden rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
              <div className="divide-y divide-sky-100/80">
                {supportLinks.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-[#F7FBFE] hover:text-[#1270A0]"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#269DD8]/10 text-[#269DD8]">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">{label}</span>
                    <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </Link>
                ))}

                <form action={logoutAction}>
                  <Button
                    type="submit"
                    variant="ghost"
                    className="h-auto w-full justify-start gap-3 rounded-none px-4 py-3 text-left text-red-600 hover:bg-red-50/70 hover:text-red-700"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                      <LogOut className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">Keluar akun</span>
                      <span className="block text-[11px] font-normal text-slate-500">
                        Keluar dari sesi ASNPedia ini
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </Button>
                </form>
              </div>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
