import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChevronRight, LogOut, Mail, UserRound } from "lucide-react";
import { auth } from "@/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { logoutAction } from "@/lib/actions/auth";

export const metadata: Metadata = {
  title: "Profil",
  description: "Informasi akun peserta ASNPedia.",
};

export default async function DashboardProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const name = session.user.name ?? "Pengguna";
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-full bg-[#F4F9FD]">
      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header>
          <h1 className="text-2xl font-bold tracking-[-0.025em] text-slate-800 sm:text-[1.75rem]">
            Profil
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
            Informasi akun yang digunakan untuk masuk ke ASNPedia.
          </p>
        </header>

        <Card className="rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
          <CardContent className="p-5 sm:p-7">
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
              <Avatar className="size-14 shrink-0 border border-sky-100 sm:size-16">
                <AvatarImage src={session.user.image ?? undefined} alt={`Profil ${name}`} />
                <AvatarFallback className="bg-[#269DD8]/12 text-base font-bold text-[#1270A0] sm:text-lg">
                  {initials || "AP"}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-base font-bold text-slate-800 sm:text-lg">
                    {name}
                  </p>
                  <Badge className="h-5 rounded-full border-0 bg-[#269DD8]/12 px-2.5 text-[10px] font-bold text-[#1270A0] hover:bg-[#269DD8]/12">
                    Peserta
                  </Badge>
                </div>

                {session.user.email ? (
                  <p className="inline-flex max-w-full items-center gap-2 truncate text-xs text-slate-500 sm:text-sm">
                    <Mail className="size-3.5 shrink-0 text-[#269DD8] sm:size-4" aria-hidden="true" />
                    <span className="truncate">{session.user.email}</span>
                  </p>
                ) : (
                  <p className="inline-flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
                    <UserRound className="size-3.5 shrink-0 text-[#269DD8] sm:size-4" aria-hidden="true" />
                    <span>Akun peserta ASNPedia</span>
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <section className="space-y-2" aria-labelledby="profile-account-actions">
          <h2 id="profile-account-actions" className="px-1 text-xs font-semibold text-slate-500">
            Akun
          </h2>
          <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_10px_28px_-22px_rgba(18,112,160,0.2)]">
            <form action={logoutAction}>
              <Button
                type="submit"
                variant="ghost"
                className="h-auto min-h-16 w-full justify-start gap-3 rounded-2xl px-4 py-3 text-left text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <LogOut className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">Keluar akun</span>
                  <span className="mt-0.5 block text-xs font-normal text-slate-500">
                    Keluar dari akun ASNPedia ini.
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
              </Button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
