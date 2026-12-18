"use client";

import { useState, useTransition } from "react";
import { KeyRound, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePasswordAction } from "@/lib/actions/profile";

interface ProfileSecurityCardProps {
  hasGoogle: boolean;
  hasPassword: boolean;
  email: string;
}

/** Displays login providers and provides an inline password change form for credential accounts. */
export function ProfileSecurityCard({
  hasGoogle,
  hasPassword,
  email,
}: ProfileSecurityCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    setFeedback(null);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setIsOpen((prev) => !prev);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (newPassword !== confirmPassword) {
      setFeedback({ ok: false, text: "Konfirmasi kata sandi baru tidak cocok." });
      return;
    }

    const formData = new FormData();
    formData.set("currentPassword", currentPassword);
    formData.set("newPassword", newPassword);
    formData.set("confirmPassword", confirmPassword);

    startTransition(async () => {
      const result = await changePasswordAction(formData);
      if (result.ok) {
        setFeedback({ ok: true, text: result.message });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setIsOpen(false);
      } else {
        setFeedback({ ok: false, text: result.message });
      }
    });
  };

  return (
    <Card className="gap-0 rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
      <CardHeader className="flex flex-row items-center gap-3 border-b border-sky-100/80 px-5 py-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#269DD8]/10 text-[#269DD8]">
          <ShieldCheck className="size-[18px]" aria-hidden="true" />
        </span>
        <div>
          <CardTitle className="text-sm font-bold tracking-tight text-slate-800 sm:text-base">
            Keamanan Akun
          </CardTitle>
          <p className="text-xs text-slate-500">
            Metode masuk dan perlindungan akunmu
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-3.5 p-5">
        {hasGoogle ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-sky-100 bg-[#F7FBFE] px-3.5 py-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800">Google Sign-In</p>
              <p className="mt-0.5 truncate text-[11px] text-slate-500">
                Terhubung ke {email}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
              Aktif
            </span>
          </div>
        ) : null}

        {hasPassword ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-sky-100 bg-[#F7FBFE] px-3.5 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <KeyRound className="size-4 shrink-0 text-[#269DD8]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800">Kata sandi akun</p>
                  <p className="text-[11px] text-slate-500">Minimal 8 karakter terenkripsi</p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleToggle}
                className="h-8 shrink-0 rounded-lg border-sky-200 bg-white px-2.5 text-xs font-semibold text-[#1270A0] hover:bg-[#269DD8]/8 hover:text-[#1270A0]"
              >
                {isOpen ? "Tutup" : "Ubah sandi"}
              </Button>
            </div>

            {isOpen ? (
              <form
                onSubmit={handleSubmit}
                className="space-y-3 rounded-xl border border-sky-100 bg-white p-3.5"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="currentPassword" className="text-xs font-medium text-slate-700">
                    Kata sandi saat ini
                  </Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    required
                    disabled={isPending}
                    className="h-9 rounded-xl border-sky-200 text-sm focus-visible:border-[#269DD8] focus-visible:ring-2 focus-visible:ring-[#269DD8]/20"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="newPassword" className="text-xs font-medium text-slate-700">
                    Kata sandi baru
                  </Label>
                  <Input
                    id="newPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    required
                    disabled={isPending}
                    className="h-9 rounded-xl border-sky-200 text-sm focus-visible:border-[#269DD8] focus-visible:ring-2 focus-visible:ring-[#269DD8]/20"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword" className="text-xs font-medium text-slate-700">
                    Ulangi kata sandi baru
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                    disabled={isPending}
                    className="h-9 rounded-xl border-sky-200 text-sm focus-visible:border-[#269DD8] focus-visible:ring-2 focus-visible:ring-[#269DD8]/20"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleToggle}
                    disabled={isPending}
                    className="h-8 rounded-lg text-xs text-slate-500"
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={isPending}
                    className="h-8 rounded-lg bg-[#269DD8] px-3.5 text-xs font-semibold text-white hover:bg-[#1A8CC8]"
                  >
                    {isPending ? (
                      <Loader2 className="mr-1.5 size-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Lock className="mr-1.5 size-3.5" aria-hidden="true" />
                    )}
                    Simpan sandi
                  </Button>
                </div>
              </form>
            ) : null}
          </div>
        ) : (
          <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-500">
            Autentikasi akun ini dikelola langsung melalui Google sehingga tidak memerlukan kata sandi terpisah.
          </p>
        )}

        {feedback ? (
          <p
            role="status"
            className={`rounded-xl px-3 py-2 text-xs font-medium ${
              feedback.ok
                ? "bg-teal-50 text-teal-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {feedback.text}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
