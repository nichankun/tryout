import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { questions, type QuestionChoice } from "@/db/database/schema";
import { deleteQuestionImage, parseQuestionImageUrl } from "@/lib/question-image-storage";

interface QuestionImageReferences {
  imageUrl: string | null;
  pilihan: QuestionChoice[];
}

export const QUESTION_IMAGE_CLEANUP_WARNING = "Perubahan tersimpan, tetapi beberapa file gambar yang sudah tidak dipakai belum berhasil dihapus dari storage. Periksa izin DeleteObject pada access key dan hapus file yang tertinggal dari bucket.";

export function collectQuestionImageUrls(rows: readonly QuestionImageReferences[]) {
  const imageUrls = new Set<string>();

  for (const row of rows) {
    if (row.imageUrl) imageUrls.add(row.imageUrl);
    for (const choice of row.pilihan) {
      if (choice.imageUrl) imageUrls.add(choice.imageUrl);
    }
  }

  return [...imageUrls];
}

export async function deleteUnusedQuestionImages(imageUrls: readonly (string | null | undefined)[]) {
  const locations = new Map<string, NonNullable<ReturnType<typeof parseQuestionImageUrl>>>();

  for (const imageUrl of imageUrls) {
    if (!imageUrl || locations.has(imageUrl)) continue;
    const location = parseQuestionImageUrl(imageUrl);
    if (location) locations.set(imageUrl, location);
  }

  if (locations.size === 0) return { deletedCount: 0, failedCount: 0 };

  const packageIds = [...new Set([...locations.values()].map(({ packageId }) => packageId))];
  const references = await db
    .select({ packageId: questions.packageId, imageUrl: questions.imageUrl, pilihan: questions.pilihan })
    .from(questions)
    .where(inArray(questions.packageId, packageIds));
  const referencedImageUrls = new Set(collectQuestionImageUrls(references));
  const unreferencedLocations = [...locations]
    .filter(([imageUrl]) => !referencedImageUrls.has(imageUrl))
    .map(([, location]) => location);

  let nextIndex = 0;
  let deletedCount = 0;
  let failedCount = 0;
  const workerCount = Math.min(8, unreferencedLocations.length);

  await Promise.all(Array.from({ length: workerCount }, async () => {
    while (nextIndex < unreferencedLocations.length) {
      const location = unreferencedLocations[nextIndex];
      nextIndex += 1;

      try {
        await deleteQuestionImage(location);
        deletedCount += 1;
      } catch (error) {
        failedCount += 1;
        console.error("[Question image delete error]", error);
      }
    }
  }));

  return {
    deletedCount,
    failedCount,
  };
}

export async function cleanupRemovedQuestionImages(imageUrls: readonly string[]) {
  if (imageUrls.length === 0) return undefined;

  try {
    const result = await deleteUnusedQuestionImages(imageUrls);
    return result.failedCount > 0 ? QUESTION_IMAGE_CLEANUP_WARNING : undefined;
  } catch (error) {
    console.error("[Question image cleanup error]", error);
    return QUESTION_IMAGE_CLEANUP_WARNING;
  }
}
