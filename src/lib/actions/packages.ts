"use server";

/**
 * lib/actions/packages.ts
 *
 * Server Action Produksi untuk Manajemen Paket Tryout (Admin Only).
 * Dioptimalkan dengan Zod Schema Composition, Centralized Auth,
 * dan penambahan fungsi CRUD lengkap untuk mendukung integrasi Panel Admin.
 */

import { requireAdminAccess } from "@/lib/authz";
import { db } from "@/db";
import {
  adminAuditLogs,
  orders,
  questions,
  tryoutAttempts,
  tryoutHistories,
  tryoutPackages,
  userAccess,
} from "@/db/database/schema";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { createAdminAuditEntry } from "@/lib/security/admin-audit";
import { cleanupRemovedQuestionImages, collectQuestionImageUrls } from "@/lib/question-image-cleanup";

// ==========================================
// KONSTANTA & KONFIGURASI UMUM
// ==========================================
const ERROR_MESSAGES = {
  unauthorized:  "Akses ditolak. Silakan login kembali.",
  forbidden:     "Akses ditolak. Otorisasi Admin diperlukan.",
  invalidFormat: "Format data paket tidak valid.",
  internalError: "Terjadi kegagalan sistem pada server database.",
  packageNotFound: "Paket tidak ditemukan.",
  packageHasReferences: "Paket tidak dapat dihapus karena memiliki transaksi, akses pembelian, riwayat ujian, atau sesi pengerjaan.",
  activePackageHasReferences: "Paket tidak dapat dihapus karena memiliki transaksi, akses pembelian, riwayat ujian, atau sesi pengerjaan. Nonaktifkan paket melalui menu titik tiga jika ingin menghentikan penjualan.",
  inactivePackageHasReferences: "Paket ini sudah nonaktif, tetapi tidak dapat dihapus karena masih memiliki transaksi, akses pembelian, riwayat ujian, atau sesi pengerjaan.",
} as const;

// ==========================================
// ZOD SCHEMAS (Komposisi DRY)
// ==========================================
const BasePackageSchema = z.object({
  title:       z.string().min(5, "Judul paket minimal berisi 5 karakter"),
  description: z.string().optional().nullable(),
  price:       z.number().int().min(0, "Harga tidak boleh negatif"),
  originalPrice: z.number().int().min(0, "Harga normal tidak boleh negatif").nullable(),
});

const validatePackagePricing = (
  data: z.infer<typeof BasePackageSchema>,
  context: z.RefinementCtx,
) => {
  if (data.originalPrice !== null && data.originalPrice <= data.price) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["originalPrice"],
      message: "Harga normal harus lebih tinggi daripada harga promo.",
    });
  }
};

const CreatePackageSchema = BasePackageSchema.superRefine(validatePackagePricing);

const UpdatePackageSchema = BasePackageSchema.extend({
  id:       z.number().int().positive(),
  isActive: z.boolean().optional(),
}).superRefine(validatePackagePricing);

export type CreatePackageInput = z.infer<typeof CreatePackageSchema>;
export type UpdatePackageInput = z.infer<typeof UpdatePackageSchema>;

// ==========================================
// HELPER: VALIDASI OTORISASI TERPUSAT
// ==========================================
// ==========================================
// HELPER: HANDLE ERROR TERPUSAT
// ==========================================
function handleActionError(error: unknown) {
  console.error("[PackageAction Error]:", error);
  const msg = error instanceof Error ? error.message : "";
  return {
    success: false as const,
    error: msg === "UNAUTHORIZED"
      ? ERROR_MESSAGES.unauthorized
      : msg === "FORBIDDEN"
        ? ERROR_MESSAGES.forbidden
        : ERROR_MESSAGES.internalError,
  };
}

// ==========================================
// ACTION 1: CREATE PACKAGE
// ==========================================
export async function createPackageAction(input: CreatePackageInput) {
  try {
    const actor = await requireAdminAccess();

    const parsed = CreatePackageSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false as const,
        error:   ERROR_MESSAGES.invalidFormat,
        details: parsed.error.flatten(),
      };
    }

    const packageId = await db.transaction(async (tx) => {
      const [createdPackage] = await tx.insert(tryoutPackages).values({
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        price: parsed.data.price,
        originalPrice: parsed.data.originalPrice,
        isActive: true,
      }).returning({ id: tryoutPackages.id });

      await tx.insert(adminAuditLogs).values(createAdminAuditEntry(actor, {
        action: "package.created",
        targetType: "package",
        targetId: String(createdPackage.id),
        metadata: {
          title: parsed.data.title,
          price: parsed.data.price,
          originalPrice: parsed.data.originalPrice,
        },
      }));

      return createdPackage.id;
    });

    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/paket");
    revalidatePath("/admin/packages");
    return { success: true as const, packageId };
  } catch (error: unknown) {
    return handleActionError(error);
  }
}

// ==========================================
// ACTION 2: UPDATE PACKAGE
// ==========================================
export async function updatePackageAction(input: UpdatePackageInput) {
  try {
    const actor = await requireAdminAccess();

    const parsed = UpdatePackageSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false as const,
        error:   ERROR_MESSAGES.invalidFormat,
        details: parsed.error.flatten(),
      };
    }

    const { id, ...updatePayload } = parsed.data;

    const wasUpdated = await db.transaction(async (tx) => {
      const [updatedPackage] = await tx
        .update(tryoutPackages)
        .set(updatePayload)
        .where(eq(tryoutPackages.id, id))
        .returning({ id: tryoutPackages.id });

      if (!updatedPackage) return false;

      await tx.insert(adminAuditLogs).values(createAdminAuditEntry(actor, {
        action: "package.updated",
        targetType: "package",
        targetId: String(id),
        metadata: {
          title: parsed.data.title,
          description: parsed.data.description ?? null,
          price: parsed.data.price,
          originalPrice: parsed.data.originalPrice,
          isActive: parsed.data.isActive ?? null,
        },
      }));

      return true;
    });

    if (!wasUpdated) return { success: false as const, error: ERROR_MESSAGES.packageNotFound };

    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/paket");
    revalidatePath("/admin/packages");
    revalidatePath(`/admin/packages/${id}`);
    revalidatePath(`/checkout/${id}`);
    return { success: true as const };
  } catch (error: unknown) {
    return handleActionError(error);
  }
}

export async function setPackageActiveAction(packageId: number, isActive: boolean) {
  try {
    const actor = await requireAdminAccess();
    const parsed = z.object({
      packageId: z.number().int().positive(),
      isActive: z.boolean(),
    }).safeParse({ packageId, isActive });
    if (!parsed.success) {
      return { success: false as const, error: ERROR_MESSAGES.invalidFormat };
    }

    const result = await db.transaction(async (tx) => {
      const [targetPackage] = await tx
        .select({ id: tryoutPackages.id, isActive: tryoutPackages.isActive })
        .from(tryoutPackages)
        .where(eq(tryoutPackages.id, parsed.data.packageId))
        .limit(1);

      if (!targetPackage) return { status: "missing" as const };
      if (targetPackage.isActive === parsed.data.isActive) return { status: "unchanged" as const };

      await tx
        .update(tryoutPackages)
        .set({ isActive: parsed.data.isActive })
        .where(eq(tryoutPackages.id, parsed.data.packageId));

      await tx.insert(adminAuditLogs).values(createAdminAuditEntry(actor, {
        action: parsed.data.isActive ? "package.activated" : "package.deactivated",
        targetType: "package",
        targetId: String(parsed.data.packageId),
        metadata: { isActive: parsed.data.isActive },
      }));

      return { status: "updated" as const };
    });

    if (result.status === "missing") {
      return { success: false as const, error: ERROR_MESSAGES.packageNotFound };
    }

    if (result.status === "updated") {
      revalidatePath("/");
      revalidatePath("/dashboard");
      revalidatePath("/dashboard/paket");
      revalidatePath("/admin/packages");
      revalidatePath(`/admin/packages/${parsed.data.packageId}`);
      revalidatePath(`/checkout/${parsed.data.packageId}`);
    }

    return { success: true as const, isActive: parsed.data.isActive };
  } catch (error: unknown) {
    return handleActionError(error);
  }
}

// ==========================================
// ACTION 3: DELETE PACKAGE
// ==========================================
export async function deletePackageAction(packageId: number) {
  try {
    const actor = await requireAdminAccess();
    const parsedPackageId = z.number().int().positive().safeParse(packageId);
    if (!parsedPackageId.success) {
      return { success: false as const, error: ERROR_MESSAGES.invalidFormat };
    }

    const result = await db.transaction(async (tx) => {
      const [targetPackage] = await tx
        .select({ id: tryoutPackages.id, title: tryoutPackages.title, isActive: tryoutPackages.isActive })
        .from(tryoutPackages)
        .where(eq(tryoutPackages.id, parsedPackageId.data))
        .limit(1);

      if (!targetPackage) return { status: "missing" as const, imageUrls: [] as string[] };

      const [relatedOrder] = await tx
        .select({ id: orders.id })
        .from(orders)
        .where(eq(orders.packageId, parsedPackageId.data))
        .limit(1);
      const [relatedAccess] = await tx
        .select({ id: userAccess.id })
        .from(userAccess)
        .where(eq(userAccess.packageId, parsedPackageId.data))
        .limit(1);
      const [relatedHistory] = await tx
        .select({ id: tryoutHistories.id })
        .from(tryoutHistories)
        .where(eq(tryoutHistories.packageId, parsedPackageId.data))
        .limit(1);
      const [relatedAttempt] = await tx
        .select({ id: tryoutAttempts.id })
        .from(tryoutAttempts)
        .where(eq(tryoutAttempts.packageId, parsedPackageId.data))
        .limit(1);

      if (relatedOrder || relatedAccess || relatedHistory || relatedAttempt) {
        return {
          status: "has-references" as const,
          isActive: Boolean(targetPackage.isActive),
          imageUrls: [] as string[],
        };
      }

      const packageQuestions = await tx
        .select({ imageUrl: questions.imageUrl, pilihan: questions.pilihan })
        .from(questions)
        .where(eq(questions.packageId, parsedPackageId.data));

      const [deletedPackage] = await tx
        .delete(tryoutPackages)
        .where(eq(tryoutPackages.id, parsedPackageId.data))
        .returning({ id: tryoutPackages.id, title: tryoutPackages.title });

      if (deletedPackage) {
        await tx.insert(adminAuditLogs).values(createAdminAuditEntry(actor, {
          action: "package.deleted",
          targetType: "package",
          targetId: String(parsedPackageId.data),
          metadata: { title: deletedPackage.title },
        }));
      }

      return deletedPackage
        ? { status: "success" as const, imageUrls: collectQuestionImageUrls(packageQuestions) }
        : { status: "missing" as const, imageUrls: [] as string[] };
    });

    if (result.status === "missing") {
      return { success: false as const, error: ERROR_MESSAGES.packageNotFound };
    }
    if (result.status === "has-references") {
      return {
        success: false as const,
        error: result.isActive
          ? ERROR_MESSAGES.activePackageHasReferences
          : ERROR_MESSAGES.inactivePackageHasReferences,
      };
    }

    const warning = await cleanupRemovedQuestionImages(result.imageUrls);
    revalidatePath("/admin/packages");
    return { success: true as const, ...(warning ? { warning } : {}) };
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23503"
    ) {
      return { success: false as const, error: ERROR_MESSAGES.packageHasReferences };
    }
    return handleActionError(error);
  }
}
