"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Loader2,
  Mail,
  Pencil,
  ShieldCheck,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { updateProfileNameAction } from "@/lib/actions/profile";

interface ProfileIdentityCardProps {
  initialName: string;
  email: string;
  image: string | null;
  role: "ADMIN" | "USER";
  emailVerified: boolean;
  joinedAtIso: string;
  loginMethodLabel: string;
  stats: {
    unlockedCount: number;
    availableCount: number;
    totalSessions: number;
    passedSessions: number;
    bestScore: number;
    bestPackageTitle: string | null;
  };
}

const joinedDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "AP"
  );
}

/** Unified profile hero card with inline name editor and integrated progress metrics strip. */
export function ProfileIdentityCard({
  initialName,
  email,
  image,
  role,
  emailVerified,
  joinedAtIso,
  loginMethodLabel,
  stats,
}: ProfileIdentityCardProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialName);
  const [draftName, setDraftName] = useState(initialName);
  const [isEditing, setIsEditing] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const joinedLabel = joinedDateFormatter.format(new Date(joinedAtIso));
  const isAdmin = role === "ADMIN";

  const handleOpenEdit = () => {
    setDraftName(displayName);
    setFeedback(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraftName(displayName);
    setFeedback(null);
    setIsEditing(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draftName.trim();
    if (trimmed === displayName) {
      setIsEditing(false);
      return;
    }

    const formData = new FormData();
    formData.set("name", trimmed);

    startTransition(async () => {
      const result = await updateProfileNameAction(formData);
      if (result.ok) {
        const nextName = result.name ?? trimmed;
        setDisplayName(nextName);
        setDraftName(nextName);
        setIsEditing(false);
        setFeedback({ ok: true, text: result.message });
        router.refresh();
      } else {
        setFeedback({ ok: false, text: result.message });
      }
    });
  };

  const metricItems = [
    {
      label: "Paket aktif",
      value: stats.unlockedCount,
      detail: `dari ${stats.availableCount} paket`,
      accent: false,
    },
    {
      label: "Sesi tryout",
      value: stats.totalSessions,
      detail: stats.totalSessions > 0 ? `${stats.passedSessions} lulus target` : "belum ada",
      accent: false,
    },
    {
      label: "Skor terbaik",
      value: stats.bestScore,
      detail: stats.bestPackageTitle ?? "belum ada",
      accent: true,
    },
  ];

  return (
    <Card className="gap-0 overflow-hidden rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-start gap-3.5 sm:gap-5">
          <Avatar className="size-14 shrink-0 border-2 border-sky-100 sm:size-[72px]">
            <AvatarImage
              src={image ?? undefined}
              alt={`Profil ${displayName}`}
              loading="eager"
              referrerPolicy="no-referrer"
            />
            <AvatarFallback className="bg-[#269DD8]/12 text-base font-bold text-[#1270A0] sm:text-lg">
              {getInitials(displayName)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-2">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Input
                    name="name"
                    value={draftName}
                    onChange={(event) => setDraftName(event.target.value)}
                    placeholder="Nama tampilan"
                    aria-label="Nama tampilan"
                    minLength={2}
                    maxLength={100}
                    required
                    disabled={isPending}
                    className="h-9 w-full rounded-xl border-sky-200 bg-[#F7FBFE] text-sm font-medium text-slate-800 focus-visible:border-[#269DD8] focus-visible:ring-2 focus-visible:ring-[#269DD8]/20 sm:w-64"
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={isPending}
                      className="h-9 rounded-xl bg-[#269DD8] px-3.5 text-xs font-semibold text-white hover:bg-[#1A8CC8]"
                    >
                      {isPending ? (
                        <Loader2 className="mr-1.5 size-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Check className="mr-1.5 size-3.5" aria-hidden="true" />
                      )}
                      Simpan
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleCancel}
                      disabled={isPending}
                      className="h-9 rounded-xl px-2.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X className="mr-1 size-3.5" aria-hidden="true" />
                      Batal
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="truncate pt-0.5 text-base font-bold tracking-tight text-slate-800 sm:text-xl">
                    {displayName}
                  </h2>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleOpenEdit}
                    className="h-7 shrink-0 gap-1 rounded-lg border-sky-200 bg-white px-2.5 text-[11px] font-semibold text-[#1270A0] hover:bg-[#269DD8]/8 hover:text-[#1270A0] sm:h-8 sm:gap-1.5 sm:rounded-xl sm:px-3 sm:text-xs"
                  >
                    <Pencil className="size-3 text-[#269DD8] sm:size-3.5" aria-hidden="true" />
                    <span>Ubah nama</span>
                  </Button>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <Badge
                    className={
                      isAdmin
                        ? "h-5 rounded-full border-0 bg-[#1270A0]/12 px-2.5 text-[11px] font-semibold text-[#1270A0] hover:bg-[#1270A0]/12"
                        : "h-5 rounded-full border-0 bg-[#269DD8]/12 px-2.5 text-[11px] font-semibold text-[#1270A0] hover:bg-[#269DD8]/12"
                    }
                  >
                    {isAdmin ? "Admin" : "Peserta"}
                  </Badge>
                  {emailVerified ? (
                    <Badge className="h-5 gap-1 rounded-full border-0 bg-teal-50 px-2.5 text-[11px] font-semibold text-teal-700 hover:bg-teal-50">
                      <CheckCircle2 className="size-3" aria-hidden="true" />
                      Terverifikasi
                    </Badge>
                  ) : null}
                </div>
              </>
            )}

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 sm:text-[13px]">
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <Mail className="size-3.5 shrink-0 text-[#269DD8]" aria-hidden="true" />
                <span className="truncate">{email}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 shrink-0 text-[#269DD8]" aria-hidden="true" />
                <span>{loginMethodLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5 shrink-0 text-[#269DD8]" aria-hidden="true" />
                <span>Sejak {joinedLabel}</span>
              </span>
            </div>
          </div>
        </div>

        {feedback ? (
          <p
            role="status"
            className={`mt-3 rounded-xl px-3 py-2 text-xs font-medium ${
              feedback.ok
                ? "bg-teal-50 text-teal-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {feedback.text}
          </p>
        ) : null}
      </CardContent>

      <div
        className="grid grid-cols-3 divide-x divide-sky-100/80 border-t border-sky-100/80 bg-[#F7FBFE]/65"
        aria-label="Ringkasan akun"
      >
        {metricItems.map((item) => (
          <div key={item.label} className="min-w-0 px-3 py-3 sm:px-6 sm:py-3.5">
            <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">
              {item.label}
            </p>
            <div className="mt-0.5 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
              <span
                className={`font-mono text-lg font-bold tracking-tight tabular-nums sm:text-xl ${
                  item.accent ? "text-[#1270A0]" : "text-slate-800"
                }`}
              >
                {item.value}
              </span>
              <span className="truncate text-[11px] font-medium text-slate-400 sm:text-xs">
                {item.detail}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
