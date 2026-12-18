"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { APIError } from "better-auth/api";
import { z } from "zod";
import { auth, authServer } from "@/auth";

const UpdateProfileNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(100, "Nama maksimal 100 karakter."),
});

const ChangePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Kata sandi saat ini wajib diisi.")
      .max(128, "Kata sandi maksimal 128 karakter."),
    newPassword: z
      .string()
      .min(8, "Kata sandi baru minimal 8 karakter.")
      .max(128, "Kata sandi maksimal 128 karakter."),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi baru wajib diisi."),
  })
  .refine(
    ({ currentPassword, newPassword }) => currentPassword !== newPassword,
    { path: ["newPassword"], message: "Kata sandi baru harus berbeda dari kata sandi saat ini." },
  )
  .refine(
    ({ newPassword, confirmPassword }) => newPassword === confirmPassword,
    { path: ["confirmPassword"], message: "Konfirmasi kata sandi baru tidak cocok." },
  );

export type ProfileActionResult =
  | { ok: true; message: string; name?: string }
  | { ok: false; message: string };

function getAuthErrorDetail(error: unknown): string {
  if (error instanceof APIError) {
    return `${error.status} ${error.message}`.toLowerCase();
  }
  if (error instanceof Error) return error.message.toLowerCase();
  return "";
}

/** Updates the authenticated user's display name and revalidates the dashboard layout. */
export async function updateProfileNameAction(
  formData: FormData,
): Promise<ProfileActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Sesi login sudah berakhir. Silakan masuk kembali." };
  }

  const parsed = UpdateProfileNameSchema.safeParse({
    name: formData.get("name"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Periksa kembali nama tampilanmu.",
    };
  }

  try {
    await authServer.api.updateUser({
      body: { name: parsed.data.name },
      headers: await headers(),
    });
    revalidatePath("/dashboard", "layout");
    revalidatePath("/dashboard/profil");
    return {
      ok: true,
      name: parsed.data.name,
      message: "Nama profil berhasil diperbarui.",
    };
  } catch {
    return { ok: false, message: "Nama profil belum dapat diperbarui. Coba beberapa saat lagi." };
  }
}

/** Changes the authenticated credential user's password and revokes older sessions. */
export async function changePasswordAction(
  formData: FormData,
): Promise<ProfileActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, message: "Sesi login sudah berakhir. Silakan masuk kembali." };
  }

  const parsed = ChangePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Periksa kembali data kata sandi.",
    };
  }

  try {
    await authServer.api.changePassword({
      body: {
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        revokeOtherSessions: true,
      },
      headers: await headers(),
    });
    revalidatePath("/dashboard/profil");
    return {
      ok: true,
      message: "Kata sandi berhasil diperbarui. Sesi di perangkat lain telah dikeluarkan.",
    };
  } catch (error) {
    const detail = getAuthErrorDetail(error);
    if (detail.includes("invalid password") || detail.includes("invalid_password")) {
      return { ok: false, message: "Kata sandi saat ini tidak sesuai." };
    }
    if (detail.includes("credential account not found")) {
      return {
        ok: false,
        message: "Akun ini masuk menggunakan Google dan tidak memiliki kata sandi terpisah.",
      };
    }
    return { ok: false, message: "Kata sandi belum dapat diubah. Coba beberapa saat lagi." };
  }
}
