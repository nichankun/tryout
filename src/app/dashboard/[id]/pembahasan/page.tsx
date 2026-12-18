import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { and, asc, desc, eq, type SQL } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import {
  PembahasanClient,
  type PembahasanQuestion,
  type QuestionReviewStatus,
} from "@/components/dashboard/pembahasan-client";
import { db } from "@/db";
import { questions, tryoutHistories, tryoutPackages } from "@/db/database/schema";
import {
  sortQuestionsByCategoryOrder,
  type QuestionCategory,
  type QuestionSubcategory,
} from "@/lib/constants/question-categories";
import { isValidUuid, parsePositiveIntId } from "@/lib/validation";

export const dynamic = "force-dynamic";

const PilihanSchema = z.array(
  z.object({
    opsi: z.string(),
    teks: z.string().optional(),
    poin: z.number(),
    imageUrl: z.string().nullable().optional(),
    imageAlt: z.string().nullable().optional(),
  }),
);

interface PembahasanPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ historyId?: string }>;
}

export async function generateMetadata({ params }: PembahasanPageProps): Promise<Metadata> {
  const { id } = await params;
  const volumeId = parsePositiveIntId(id);
  const packageData = volumeId
    ? await db.query.tryoutPackages.findFirst({
        where: eq(tryoutPackages.id, volumeId),
        columns: { title: true },
      })
    : null;

  return {
    title: packageData ? `Pembahasan ${packageData.title}` : "Pembahasan Tryout SKD",
    description: "Pembahasan lengkap soal dan jawaban tryout SKD CPNS.",
  };
}

export default async function PembahasanPage({ params, searchParams }: PembahasanPageProps) {
  const [resolvedParams, resolvedSearchParams, session] = await Promise.all([
    params,
    searchParams,
    auth(),
  ]);

  const { id } = resolvedParams;
  const { historyId } = resolvedSearchParams;

  const volumeId = parsePositiveIntId(id);
  if (!volumeId) notFound();
  if (historyId && !isValidUuid(historyId)) notFound();

  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/dashboard/${volumeId}/pembahasan`);
  }

  const queryConditions: SQL[] = [
    eq(tryoutHistories.userId, session.user.id),
    eq(tryoutHistories.packageId, volumeId),
  ];
  if (historyId) {
    queryConditions.push(eq(tryoutHistories.id, historyId));
  }

  const [history, soalList, packageData] = await Promise.all([
    db.query.tryoutHistories.findFirst({
      where: and(...queryConditions),
      orderBy: [desc(tryoutHistories.endTime)],
      columns: {
        id: true,
        skorTwk: true,
        skorTiu: true,
        skorTkp: true,
        totalSkor: true,
        jawabanSiswa: true,
      },
    }),
    db.query.questions.findMany({
      where: eq(questions.packageId, volumeId),
      orderBy: [asc(questions.id)],
      columns: {
        id: true,
        kategori: true,
        subkategori: true,
        pertanyaan: true,
        imageUrl: true,
        imageAlt: true,
        pembahasan: true,
        pilihan: true,
      },
    }),
    db.query.tryoutPackages.findFirst({
      where: eq(tryoutPackages.id, volumeId),
      columns: { title: true },
    }),
  ]);

  if (!history || soalList.length === 0 || !packageData) notFound();

  const jawabanSiswa = history.jawabanSiswa ?? {};

  const enrichedSoal: PembahasanQuestion[] = sortQuestionsByCategoryOrder(soalList).map(
    (soal, index) => {
      const parsed = PilihanSchema.safeParse(soal.pilihan);
      const daftarPilihan = parsed.success ? parsed.data : [];

      const bestChoice =
        daftarPilihan.length > 0
          ? daftarPilihan.reduce((a, b) => (a.poin >= b.poin ? a : b))
          : null;
      const jawabanBenar = bestChoice?.opsi ?? "N/A";
      const maxPoin = bestChoice?.poin ?? 0;

      const jawabanUser = jawabanSiswa[String(soal.id)] ?? null;

      const pickedChoice = jawabanUser
        ? daftarPilihan.find((choice) => choice.opsi === jawabanUser)
        : null;
      const userPoin = jawabanUser !== null ? (pickedChoice?.poin ?? 0) : null;

      let status: QuestionReviewStatus = "kosong";
      if (jawabanUser !== null && userPoin !== null) {
        if (userPoin >= maxPoin && maxPoin > 0) {
          status = "benar";
        } else if (soal.kategori === "TKP" && userPoin > 0) {
          status = "parsial";
        } else {
          status = "salah";
        }
      }

      return {
        id: soal.id,
        nomor: index + 1,
        subTest: soal.kategori as QuestionCategory,
        subkategori: soal.subkategori as QuestionSubcategory | null,
        pertanyaan: soal.pertanyaan,
        imageUrl: soal.imageUrl,
        imageAlt: soal.imageAlt,
        pembahasan: soal.pembahasan,
        pilihan: daftarPilihan,
        jawabanBenar,
        maxPoin,
        jawabanUser,
        userPoin,
        status,
      };
    },
  );

  const matchedAnswerCount = enrichedSoal.filter((item) => item.jawabanUser !== null).length;
  const isUnmappedLegacyAnswers =
    Object.keys(jawabanSiswa).length > 0 && matchedAnswerCount === 0;

  return (
    <PembahasanClient
      packageId={volumeId}
      packageTitle={packageData.title}
      historyId={history.id}
      totalSkor={history.totalSkor}
      skorTwk={history.skorTwk}
      skorTiu={history.skorTiu}
      skorTkp={history.skorTkp}
      questions={enrichedSoal}
      isUnmappedLegacyAnswers={isUnmappedLegacyAnswers}
    />
  );
}
