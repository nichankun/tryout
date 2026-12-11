import "dotenv/config";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { adminAuditLogs, questions, tryoutPackages } from "@/db/database/schema";
import {
  QUESTION_CATEGORIES,
  QUESTION_SUBCATEGORY_VALUES,
  isQuestionSubcategoryForCategory,
  type QuestionCategory,
  type QuestionSubcategory,
} from "@/lib/constants/question-categories";
import {
  deleteQuestionImage,
  parseQuestionImageUrl,
  storeQuestionImage,
} from "@/lib/question-image-storage";

const OPSI_PILIHAN = ["A", "B", "C", "D", "E"] as const;
const STORED_URL_PATTERN =
  /^\/api\/question-images\/\d+\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(?:png|jpg|webp)$/i;

const RawChoiceSchema = z.object({
  opsi: z.enum(OPSI_PILIHAN),
  teks: z.string().trim().max(500).optional().default(""),
  poin: z.number().int().min(0).max(5),
  imageUrl: z.string().trim().min(1).max(256).nullable().optional(),
  imageAlt: z.string().trim().max(300).nullable().optional(),
});

const RawQuestionSchema = z
  .object({
    kategori: z.enum(QUESTION_CATEGORIES),
    subkategori: z.enum(QUESTION_SUBCATEGORY_VALUES).nullable().optional(),
    pertanyaan: z.string().min(10, "Pertanyaan minimal 10 karakter."),
    imageUrl: z.string().trim().min(1).max(256).nullable().optional(),
    imageAlt: z.string().trim().max(300).nullable().optional(),
    pembahasan: z.string().min(10, "Pembahasan minimal 10 karakter."),
    pilihan: z
      .array(RawChoiceSchema)
      .length(5, "Soal harus memiliki tepat 5 pilihan (A-E).")
      .superRefine((choices, context) => {
        choices.forEach((choice, index) => {
          if (!choice.teks?.trim() && !choice.imageUrl) {
            context.addIssue({
              code: "custom",
              path: [index, "teks"],
              message: "Setiap pilihan harus memiliki teks atau imageUrl.",
            });
          }
        });
      }),
  })
  .superRefine((question, context) => {
    if (question.subkategori && !isQuestionSubcategoryForCategory(question.kategori, question.subkategori)) {
      context.addIssue({
        code: "custom",
        path: ["subkategori"],
        message: "Subkategori tidak sesuai dengan kategori utama.",
      });
    }
  });

const RawQuestionArraySchema = z.array(RawQuestionSchema).min(1, "File soal tidak boleh kosong.");

type RawQuestion = z.infer<typeof RawQuestionSchema>;

interface CliOptions {
  packageId: number;
  files: string[];
  assetsDir: string;
  prepareOnly: boolean;
  outputPath?: string;
}

function printUsage() {
  console.log(`Penggunaan:
  pnpm exec tsx scripts/import-question-package.ts --packageId=<ID> [--file=<path> ...] [--assetsDir=<dir>] [--prepare-only] [--out=<path>]

Contoh:
  pnpm exec tsx scripts/import-question-package.ts --packageId=1 --file=data/paket-1-twk-kepmenpanrb-674-2026.json --file=data/paket-1-tiu-kepmenpanrb-674-2026.json
  pnpm exec tsx scripts/import-question-package.ts --packageId=1 --prepare-only --out=data/paket-1-tiu-ready-pkg1.json`);
}

function parseCliArgs(argv: string[]): CliOptions {
  if (argv.includes("--help") || argv.includes("-h")) {
    printUsage();
    process.exit(0);
  }

  let packageId = 0;
  const files: string[] = [];
  let assetsDir = "data/paket-1-tiu-assets";
  let prepareOnly = false;
  let outputPath: string | undefined;

  for (const arg of argv) {
    if (arg.startsWith("--packageId=")) {
      packageId = Number.parseInt(arg.slice("--packageId=".length), 10);
    } else if (arg.startsWith("--file=")) {
      const value = arg.slice("--file=".length);
      for (const item of value.split(",")) {
        const trimmed = item.trim();
        if (trimmed) files.push(trimmed);
      }
    } else if (arg.startsWith("--assetsDir=")) {
      assetsDir = arg.slice("--assetsDir=".length).trim();
    } else if (arg === "--prepare-only") {
      prepareOnly = true;
    } else if (arg.startsWith("--out=")) {
      outputPath = arg.slice("--out=".length).trim();
    } else {
      throw new Error(`Argumen tidak dikenal: ${arg}`);
    }
  }

  if (!Number.isInteger(packageId) || packageId < 1) {
    throw new Error("--packageId wajib berupa bilangan bulat positif (contoh: --packageId=1).");
  }

  if (files.length === 0) {
    files.push("data/paket-1-tiu-kepmenpanrb-674-2026.json");
  }

  return { packageId, files, assetsDir, prepareOnly, outputPath };
}

function getContentType(filename: string) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  throw new Error(`Ekstensi gambar tidak didukung: ${filename}`);
}

async function resolveImageUrl(
  rawUrl: string | null | undefined,
  packageId: number,
  assetsDir: string,
  uploadedCache: Map<string, string>,
): Promise<string | null> {
  if (!rawUrl) return null;

  if (STORED_URL_PATTERN.test(rawUrl)) {
    if (!rawUrl.startsWith(`/api/question-images/${packageId}/`)) {
      throw new Error(`URL gambar ${rawUrl} bukan milik packageId ${packageId}.`);
    }
    return rawUrl;
  }

  const safeFilename = path.basename(rawUrl);
  if (safeFilename !== rawUrl || safeFilename.includes("..")) {
    throw new Error(`Nama file gambar harus nama file tunggal di dalam assetsDir: ${rawUrl}`);
  }

  const cached = uploadedCache.get(safeFilename);
  if (cached) return cached;

  const fullPath = path.resolve(assetsDir, safeFilename);
  const bytes = await readFile(fullPath);
  const file = new File([bytes], safeFilename, { type: getContentType(safeFilename) });
  const stored = await storeQuestionImage(packageId, file);
  uploadedCache.set(safeFilename, stored.imageUrl);
  return stored.imageUrl;
}

async function main() {
  const options = parseCliArgs(process.argv.slice(2));

  if (!process.env.NODE_ENV && !process.env.QUESTION_IMAGE_S3_BUCKET?.trim()) {
    (process.env as Record<string, string | undefined>).NODE_ENV = "development";
  }

  const allRawQuestions: RawQuestion[] = [];
  for (const filePath of options.files) {
    const text = await readFile(path.resolve(filePath), "utf8");
    const parsedJson: unknown = JSON.parse(text);
    const validated = RawQuestionArraySchema.parse(parsedJson);
    allRawQuestions.push(...validated);
  }

  if (!options.prepareOnly) {
    const pkg = await db.query.tryoutPackages.findFirst({
      where: eq(tryoutPackages.id, options.packageId),
      columns: { id: true, title: true },
    });
    if (!pkg) {
      throw new Error(`Paket dengan ID ${options.packageId} tidak ditemukan di database.`);
    }
    console.log(`Target paket #${pkg.id}: ${pkg.title}`);
  }

  const uploadedCache = new Map<string, string>();
  const resolvedQuestions: Array<{
    kategori: QuestionCategory;
    subkategori: QuestionSubcategory | null;
    pertanyaan: string;
    imageUrl: string | null;
    imageAlt: string | null;
    pembahasan: string;
    pilihan: Array<{
      opsi: (typeof OPSI_PILIHAN)[number];
      teks: string;
      poin: number;
      imageUrl: string | null;
      imageAlt: string | null;
    }>;
  }> = [];

  try {
    for (const q of allRawQuestions) {
      const questionImageUrl = await resolveImageUrl(q.imageUrl, options.packageId, options.assetsDir, uploadedCache);
      const resolvedChoices = [];
      for (const choice of q.pilihan) {
        const choiceImageUrl = await resolveImageUrl(choice.imageUrl, options.packageId, options.assetsDir, uploadedCache);
        resolvedChoices.push({
          opsi: choice.opsi,
          teks: choice.teks ?? "",
          poin: choice.poin,
          imageUrl: choiceImageUrl,
          imageAlt: choice.imageAlt ?? null,
        });
      }

      resolvedQuestions.push({
        kategori: q.kategori,
        subkategori: q.subkategori ?? null,
        pertanyaan: q.pertanyaan,
        imageUrl: questionImageUrl,
        imageAlt: q.imageAlt ?? null,
        pembahasan: q.pembahasan,
        pilihan: resolvedChoices,
      });
    }

    if (options.prepareOnly) {
      const outPath = path.resolve(options.outputPath ?? `data/paket-ready-pkg${options.packageId}.json`);
      await writeFile(outPath, `${JSON.stringify(resolvedQuestions, null, 2)}\n`, "utf8");
      console.log(`Selesai menyiapkan ${resolvedQuestions.length} soal dan ${uploadedCache.size} gambar ke ${outPath}`);
      return;
    }

    await db.transaction(async (tx) => {
      await tx.insert(questions).values(
        resolvedQuestions.map((q) => ({
          packageId: options.packageId,
          kategori: q.kategori,
          subkategori: q.subkategori,
          pertanyaan: q.pertanyaan,
          imageUrl: q.imageUrl,
          imageAlt: q.imageAlt,
          pembahasan: q.pembahasan,
          isFigural: false,
          figuralConfig: null,
          pilihan: q.pilihan,
        })),
      );

      await tx.insert(adminAuditLogs).values({
        actorId: null,
        actorName: "CLI Import Script",
        actorEmail: "cli@asnpedia.local",
        action: "question.imported",
        targetType: "package",
        targetId: String(options.packageId),
        metadata: {
          packageId: options.packageId,
          count: resolvedQuestions.length,
        },
      });
    });

    console.log(
      `Berhasil mengimpor ${resolvedQuestions.length} soal dan ${uploadedCache.size} gambar ke paket #${options.packageId}.`,
    );
  } catch (error) {
    for (const storedUrl of uploadedCache.values()) {
      const location = parseQuestionImageUrl(storedUrl);
      if (location) {
        await deleteQuestionImage(location).catch(() => undefined);
      }
    }
    throw error;
  }
}

main().catch((error) => {
  console.error("Import soal gagal:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
