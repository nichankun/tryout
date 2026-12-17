"use server";

/**
 * lib/actions/questions.ts
 *
 * Server Action Produksi untuk Manajemen Bank Soal (Admin Only).
 * Dioptimalkan dengan Zod Schema Composition (DRY), Centralized Auth,
 * dan Native Bulk Insert Drizzle ORM.
 */

import { requireAdminAccess } from "@/lib/authz";
import { db } from "@/db";
import { adminAuditLogs, questions, tryoutAttempts, tryoutPackages } from "@/db/database/schema";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { and, eq, gt, inArray } from "drizzle-orm";
import { createAdminAuditEntry } from "@/lib/security/admin-audit";
import {
  cleanupRemovedQuestionImages,
  collectQuestionImageUrls,
  deleteUnusedQuestionImages,
} from "@/lib/question-image-cleanup";
import { parseQuestionImageUrl } from "@/lib/question-image-storage";
import {
  QUESTION_CATEGORIES,
  QUESTION_SUBCATEGORY_VALUES,
  isQuestionSubcategoryForCategory,
  type QuestionCategory,
  type QuestionSubcategory,
} from "@/lib/constants/question-categories";
import { MAX_POSTGRES_INT } from "@/lib/validation";

// ==========================================
// KONSTANTA & KONFIGURASI UMUM
// ==========================================
const OPSI_PILIHAN   = ["A", "B", "C", "D", "E"] as const;

const ERROR_MESSAGES = {
  unauthorized:  "Akses ditolak. Silakan login kembali.",
  forbidden:     "Akses ditolak. Otorisasi Admin diperlukan.",
  invalidFormat: "Format data soal tidak valid.",
  internalError: "Terjadi kegagalan sistem pada server database.",
  emptyImport:   "File JSON kosong, tidak ada soal untuk di-import.",
  invalidImage:  "Gambar harus diunggah ke paket yang sama dengan soal.",
  imageDeleteFailed: "Gambar belum dapat dihapus dari storage. Pastikan access key memiliki izin DeleteObject.",
  packageNotFound: "Paket tidak ditemukan.",
  activeAttempts: "Soal tidak dapat dihapus saat ada peserta yang masih mengerjakan paket ini.",
} as const;

// ==========================================
// ZOD SCHEMAS (Komposisi DRY)
// ==========================================
const ImageUrlSchema = z
  .string()
  .max(256)
  .regex(/^\/api\/question-images\/\d+\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(?:png|jpg|webp)$/i)
  .nullable()
  .optional();

// 1. Skema opsi pilihan
const PilihanSchema = z.array(
  z.object({
    opsi:     z.enum(OPSI_PILIHAN),
    teks:     z.string().trim().max(500).optional().default(""),
    poin:     z.number().int().min(0).max(5),
    imageUrl: ImageUrlSchema,
    imageAlt: z.string().trim().max(300).nullable().optional(),
  })
).length(5, "Soal harus memiliki tepat 5 pilihan opsi (A-E)").superRefine((choices, context) => {
  choices.forEach((choice, index) => {
    if (!choice.teks?.trim() && !choice.imageUrl) {
      context.addIssue({
        code: "custom",
        path: [index, "teks"],
        message: "Isi teks atau unggah gambar untuk pilihan ini.",
      });
    }
  });
});

// 2. Skema dasar (dipakai oleh Create, Update, dan Bulk)
const BaseQuestionSchema = z.object({
  kategori:    z.enum(QUESTION_CATEGORIES),
  subkategori: z.enum(QUESTION_SUBCATEGORY_VALUES).nullable().optional(),
  pertanyaan:  z.string().min(10, "Pertanyaan terlalu singkat"),
  imageUrl:    ImageUrlSchema,
  imageAlt:    z.string().trim().max(300).nullable().optional(),
  pilihan:     PilihanSchema,
  pembahasan:  z.string().min(10, "Pembahasan terlalu singkat"),
});

function validateQuestionSubcategory(
  question: { kategori: QuestionCategory; subkategori?: QuestionSubcategory | null },
  context: z.RefinementCtx,
) {
  if (question.subkategori && !isQuestionSubcategoryForCategory(question.kategori, question.subkategori)) {
    context.addIssue({
      code: "custom",
      path: ["subkategori"],
      message: "Subkategori harus sesuai dengan kategori utama.",
    });
  }
}

// 3. Turunan untuk kebutuhan spesifik
const CreateQuestionSchema = BaseQuestionSchema.extend({
  packageId: z.number().int().positive(),
  subkategori: z.enum(QUESTION_SUBCATEGORY_VALUES),
}).superRefine(validateQuestionSubcategory);

const UpdateQuestionSchema = BaseQuestionSchema.extend({
  id:        z.number().int().positive(),
  packageId: z.number().int().positive(),
  subkategori: z.enum(QUESTION_SUBCATEGORY_VALUES),
}).superRefine(validateQuestionSubcategory);

const BulkQuestionsSchema = z.array(BaseQuestionSchema.superRefine(validateQuestionSubcategory)).max(1000);

export type CreateQuestionInput = z.infer<typeof CreateQuestionSchema>;
export type UpdateQuestionInput = z.infer<typeof UpdateQuestionSchema>;

// ==========================================
// HELPER: NORMALISASI PAYLOAD (DRY)
// ==========================================
/**
 * Normalisasi data soal sebelum dikirim ke DB.
 *
 * Mengapa tidak pakai `?? undefined` di sini?
 * Drizzle ORM menerima `null` untuk kolom nullable JSONB.
 * Kita biarkan `null` masuk agar DB bisa membedakan
 * "belum pernah diisi" (NULL) vs "array kosong" ([]).
 * Jika kolom DB Anda NOT NULL, ganti `?? null` ke `?? defaultValue`.
 */
type BaseValidated = z.infer<typeof BaseQuestionSchema>;

function imagesBelongToPackage(packageId: number, question: BaseValidated) {
  const packagePrefix = `/api/question-images/${packageId}/`;
  return [question.imageUrl, ...question.pilihan.map((choice) => choice.imageUrl)]
    .every((imageUrl) => !imageUrl || imageUrl.startsWith(packagePrefix));
}

function normalizeQuestionPayload(q: BaseValidated) {
  return {
    kategori:      q.kategori,
    subkategori:   q.subkategori ?? null,
    pertanyaan:    q.pertanyaan,
    imageUrl:      q.imageUrl ?? null,
    imageAlt:      q.imageAlt ?? null,
    pembahasan:    q.pembahasan,
    isFigural:     false,
    figuralConfig: null,
    pilihan: q.pilihan.map((p) => ({
      opsi:     p.opsi,
      teks:     p.teks ?? "",
      poin:     p.poin,
      imageUrl: p.imageUrl ?? null,
      imageAlt: p.imageAlt ?? null,
    })),
  };
}

// ==========================================
// HELPER: VALIDASI OTORISASI TERPUSAT
// ==========================================
// ==========================================
// HELPER: HANDLE ERROR TERPUSAT
// ==========================================
function handleActionError(error: unknown) {
  console.error("[QuestionAction Error]:", error);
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
// ACTION 1: CREATE SINGLE QUESTION
// ==========================================
export async function createQuestionAction(input: CreateQuestionInput) {
  try {
    const actor = await requireAdminAccess();

    const parsed = CreateQuestionSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false as const, error: ERROR_MESSAGES.invalidFormat, details: parsed.error.flatten() };
    }

    if (!imagesBelongToPackage(parsed.data.packageId, parsed.data)) {
      return { success: false as const, error: ERROR_MESSAGES.invalidImage };
    }

    const { packageId, ...baseData } = parsed.data;
    await db.transaction(async (tx) => {
      const [createdQuestion] = await tx.insert(questions).values({
        packageId,
        ...normalizeQuestionPayload(baseData),
      }).returning({ id: questions.id });

      await tx.insert(adminAuditLogs).values(createAdminAuditEntry(actor, {
        action: "question.created",
        targetType: "question",
        targetId: String(createdQuestion.id),
        metadata: { packageId, category: parsed.data.kategori },
      }));
    });

    revalidatePath(`/admin/packages/${packageId}`);
    return { success: true as const };
  } catch (error: unknown) {
    return handleActionError(error);
  }
}

// ==========================================
// ACTION 2: BULK IMPORT QUESTIONS (JSON)
// ==========================================
export async function importBulkQuestionsAction(
  packageId: number,
  rawQuestions: unknown
) {
  try {
    const actor = await requireAdminAccess();

    const parsedPackageId = z.number().int().min(1).max(MAX_POSTGRES_INT).safeParse(packageId);
    if (!parsedPackageId.success) {
      return { success: false as const, error: ERROR_MESSAGES.invalidFormat };
    }

    const parsed = BulkQuestionsSchema.safeParse(rawQuestions);
    if (!parsed.success) {
      console.error("Zod Validation Failed:", JSON.stringify(parsed.error.flatten(), null, 2));
      return {
        success: false as const,
        error:   ERROR_MESSAGES.invalidFormat,
        details: parsed.error.flatten(),
      };
    }

    if (parsed.data.length === 0) {
      return { success: false as const, error: ERROR_MESSAGES.emptyImport };
    }

    if (parsed.data.some((question) => !imagesBelongToPackage(parsedPackageId.data, question))) {
      return { success: false as const, error: ERROR_MESSAGES.invalidImage };
    }

    const insertPayload = parsed.data.map((q) => ({
      packageId: parsedPackageId.data,
      ...normalizeQuestionPayload(q),
    }));

    const imported = await db.transaction(async (tx) => {
      const [targetPackage] = await tx
        .select({ id: tryoutPackages.id })
        .from(tryoutPackages)
        .where(eq(tryoutPackages.id, parsedPackageId.data))
        .limit(1);
      if (!targetPackage) return false;

      await tx.insert(questions).values(insertPayload);
      await tx.insert(adminAuditLogs).values(createAdminAuditEntry(actor, {
        action: "question.imported",
        targetType: "package",
        targetId: String(parsedPackageId.data),
        metadata: { packageId: parsedPackageId.data, count: parsed.data.length },
      }));
      return true;
    });

    if (!imported) {
      return { success: false as const, error: ERROR_MESSAGES.packageNotFound };
    }

    revalidatePath(`/admin/packages/${parsedPackageId.data}`);
    return { success: true as const, totalImported: parsed.data.length };
  } catch (error: unknown) {
    return handleActionError(error);
  }
}

// ==========================================
// ACTION 3: UPDATE QUESTION
// ==========================================
export async function updateQuestionAction(input: UpdateQuestionInput) {
  try {
    const actor = await requireAdminAccess();

    const parsed = UpdateQuestionSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false as const, error: ERROR_MESSAGES.invalidFormat, details: parsed.error.flatten() };
    }

    if (!imagesBelongToPackage(parsed.data.packageId, parsed.data)) {
      return { success: false as const, error: ERROR_MESSAGES.invalidImage };
    }

    const { id, packageId, ...baseData } = parsed.data;

    const previousImageUrls = await db.transaction(async (tx) => {
      const [previousQuestion] = await tx
        .select({ imageUrl: questions.imageUrl, pilihan: questions.pilihan })
        .from(questions)
        .where(and(eq(questions.id, id), eq(questions.packageId, packageId)))
        .limit(1);

      if (!previousQuestion) return [];

      const [updatedQuestion] = await tx
        .update(questions)
        .set(normalizeQuestionPayload(baseData))
        .where(and(eq(questions.id, id), eq(questions.packageId, packageId)))
        .returning({ id: questions.id });

      if (updatedQuestion) {
        await tx.insert(adminAuditLogs).values(createAdminAuditEntry(actor, {
          action: "question.updated",
          targetType: "question",
          targetId: String(id),
          metadata: { packageId, category: parsed.data.kategori },
        }));
      }

      return collectQuestionImageUrls([previousQuestion]);
    });

    const warning = await cleanupRemovedQuestionImages(previousImageUrls);
    revalidatePath(`/admin/packages/${packageId}`);
    return { success: true as const, ...(warning ? { warning } : {}) };
  } catch (error: unknown) {
    return handleActionError(error);
  }
}

export async function deleteUnreferencedQuestionImageAction(packageId: number, imageUrl: string) {
  try {
    await requireAdminAccess();

    const parsedPackageId = z.number().int().positive().safeParse(packageId);
    const parsedImageUrl = ImageUrlSchema.safeParse(imageUrl);
    const location = parseQuestionImageUrl(imageUrl);

    if (
      !parsedPackageId.success ||
      !parsedImageUrl.success ||
      !location ||
      location.packageId !== parsedPackageId.data
    ) {
      return { success: false as const, error: ERROR_MESSAGES.invalidImage };
    }

    const result = await deleteUnusedQuestionImages([imageUrl]);
    if (result.failedCount > 0) {
      return { success: false as const, error: ERROR_MESSAGES.imageDeleteFailed };
    }

    return { success: true as const };
  } catch (error: unknown) {
    return handleActionError(error);
  }
}

// ==========================================
// ACTION 4: DELETE QUESTION
// ==========================================
export async function deleteQuestionAction(questionId: number, packageId: number) {
  try {
    const actor = await requireAdminAccess();
    const parsed = z.object({
      questionId: z.number().int().positive(),
      packageId: z.number().int().positive(),
    }).safeParse({ questionId, packageId });
    if (!parsed.success) {
      return { success: false as const, error: ERROR_MESSAGES.invalidFormat };
    }

    const result = await db.transaction(async (tx) => {
      const [activeAttempt] = await tx
        .select({ id: tryoutAttempts.id })
        .from(tryoutAttempts)
        .where(and(
          eq(tryoutAttempts.packageId, parsed.data.packageId),
          eq(tryoutAttempts.status, "in_progress"),
          gt(tryoutAttempts.expiresAt, new Date()),
        ))
        .limit(1);

      if (activeAttempt) return { status: "active" as const, imageUrls: [] as string[] };

      const [deletedQuestion] = await tx
        .delete(questions)
        .where(and(eq(questions.id, parsed.data.questionId), eq(questions.packageId, parsed.data.packageId)))
        .returning({ id: questions.id, imageUrl: questions.imageUrl, pilihan: questions.pilihan });

      if (deletedQuestion) {
        await tx.insert(adminAuditLogs).values(createAdminAuditEntry(actor, {
          action: "question.deleted",
          targetType: "question",
          targetId: String(parsed.data.questionId),
          metadata: { packageId: parsed.data.packageId },
        }));
      }

      return {
        status: deletedQuestion ? "success" as const : "missing" as const,
        imageUrls: collectQuestionImageUrls(deletedQuestion ? [deletedQuestion] : []),
      };
    });

    if (result.status === "active") {
      return { success: false as const, error: ERROR_MESSAGES.activeAttempts };
    }
    if (result.status === "missing") {
      return { success: false as const, error: "Soal tidak ditemukan di paket ini. Muat ulang halaman lalu coba lagi." };
    }

    const warning = await cleanupRemovedQuestionImages(result.imageUrls);
    revalidatePath(`/admin/packages/${parsed.data.packageId}`);
    return { success: true as const, ...(warning ? { warning } : {}) };
  } catch (error: unknown) {
    return handleActionError(error);
  }
}

export async function deleteSelectedQuestionsAction(packageId: number, questionIds: number[]) {
  try {
    const actor = await requireAdminAccess();
    const parsed = z.object({
      packageId: z.number().int().positive(),
      questionIds: z.array(z.number().int().positive()).min(1).max(1000)
        .refine((ids) => new Set(ids).size === ids.length),
    }).safeParse({ packageId, questionIds });
    if (!parsed.success) {
      return { success: false as const, error: ERROR_MESSAGES.invalidFormat };
    }

    const result = await db.transaction(async (tx) => {
      const [targetPackage] = await tx
        .select({ id: tryoutPackages.id })
        .from(tryoutPackages)
        .where(eq(tryoutPackages.id, parsed.data.packageId))
        .limit(1);
      if (!targetPackage) return { status: "package-missing" as const, imageUrls: [] as string[] };

      const [activeAttempt] = await tx
        .select({ id: tryoutAttempts.id })
        .from(tryoutAttempts)
        .where(and(
          eq(tryoutAttempts.packageId, parsed.data.packageId),
          eq(tryoutAttempts.status, "in_progress"),
          gt(tryoutAttempts.expiresAt, new Date()),
        ))
        .limit(1);
      if (activeAttempt) return { status: "active" as const, imageUrls: [] as string[] };

      const existingQuestions = await tx
        .select({ id: questions.id })
        .from(questions)
        .where(and(
          eq(questions.packageId, parsed.data.packageId),
          inArray(questions.id, parsed.data.questionIds),
        ));
      if (existingQuestions.length !== parsed.data.questionIds.length) {
        return { status: "questions-missing" as const, imageUrls: [] as string[] };
      }

      const deletedQuestions = await tx
        .delete(questions)
        .where(and(
          eq(questions.packageId, parsed.data.packageId),
          inArray(questions.id, parsed.data.questionIds),
        ))
        .returning({ id: questions.id, imageUrl: questions.imageUrl, pilihan: questions.pilihan });

      if (deletedQuestions.length !== parsed.data.questionIds.length) {
        throw new Error("QUESTION_SELECTION_CHANGED");
      }

      await tx.insert(adminAuditLogs).values(createAdminAuditEntry(actor, {
        action: "questions.selected_deleted",
        targetType: "package",
        targetId: String(parsed.data.packageId),
        metadata: { packageId: parsed.data.packageId, count: deletedQuestions.length },
      }));

      return {
        status: "success" as const,
        deletedCount: deletedQuestions.length,
        imageUrls: collectQuestionImageUrls(deletedQuestions),
      };
    });

    if (result.status === "package-missing") {
      return { success: false as const, error: ERROR_MESSAGES.packageNotFound };
    }
    if (result.status === "active") {
      return { success: false as const, error: ERROR_MESSAGES.activeAttempts };
    }
    if (result.status === "questions-missing") {
      return { success: false as const, error: "Sebagian soal sudah tidak tersedia. Muat ulang halaman dan pilih kembali." };
    }

    const warning = await cleanupRemovedQuestionImages(result.imageUrls);
    revalidatePath(`/admin/packages/${parsed.data.packageId}`);
    return {
      success: true as const,
      deletedCount: result.deletedCount,
      ...(warning ? { warning } : {}),
    };
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "QUESTION_SELECTION_CHANGED") {
      return { success: false as const, error: "Daftar soal berubah saat diproses. Muat ulang halaman lalu coba lagi." };
    }
    return handleActionError(error);
  }
}

// ==========================================
// ACTION 5: DELETE ALL QUESTIONS IN PACKAGE
// ==========================================
export async function deleteAllPackageQuestionsAction(packageId: number) {
  try {
    const actor = await requireAdminAccess();
    const parsedPackageId = z.number().int().positive().safeParse(packageId);

    if (!parsedPackageId.success) {
      return { success: false as const, error: ERROR_MESSAGES.invalidFormat };
    }

    const result = await db.transaction(async (tx) => {
      const [targetPackage] = await tx
        .select({ id: tryoutPackages.id, title: tryoutPackages.title })
        .from(tryoutPackages)
        .where(eq(tryoutPackages.id, parsedPackageId.data))
        .limit(1);

      if (!targetPackage) {
        return { status: "missing" as const, deletedCount: 0 };
      }

      const [activeAttempt] = await tx
        .select({ id: tryoutAttempts.id })
        .from(tryoutAttempts)
        .where(and(
          eq(tryoutAttempts.packageId, parsedPackageId.data),
          eq(tryoutAttempts.status, "in_progress"),
          gt(tryoutAttempts.expiresAt, new Date()),
        ))
        .limit(1);

      if (activeAttempt) {
        return { status: "active" as const, deletedCount: 0 };
      }

      const deletedQuestions = await tx
        .delete(questions)
        .where(eq(questions.packageId, parsedPackageId.data))
        .returning({ id: questions.id, imageUrl: questions.imageUrl, pilihan: questions.pilihan });

      if (deletedQuestions.length > 0) {
        await tx.insert(adminAuditLogs).values(createAdminAuditEntry(actor, {
          action: "questions.bulk_deleted",
          targetType: "package",
          targetId: String(parsedPackageId.data),
          metadata: {
            packageId: parsedPackageId.data,
            title: targetPackage.title,
            count: deletedQuestions.length,
          },
        }));
      }

      return {
        status: "success" as const,
        deletedCount: deletedQuestions.length,
        imageUrls: collectQuestionImageUrls(deletedQuestions),
      };
    });

    if (result.status === "missing") {
      return { success: false as const, error: ERROR_MESSAGES.packageNotFound };
    }

    if (result.status === "active") {
      return { success: false as const, error: ERROR_MESSAGES.activeAttempts };
    }

    const warning = await cleanupRemovedQuestionImages(result.imageUrls);
    revalidatePath(`/admin/packages/${parsedPackageId.data}`);
    revalidatePath("/admin/packages");
    return { success: true as const, deletedCount: result.deletedCount, ...(warning ? { warning } : {}) };
  } catch (error: unknown) {
    return handleActionError(error);
  }
}
