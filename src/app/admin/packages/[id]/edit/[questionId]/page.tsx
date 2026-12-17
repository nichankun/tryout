/**
 * app/admin/packages/[id]/edit/[questionId]/page.tsx
 */

import { db } from "@/db";
import { questions } from "@/db/database/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import EditQuestionFormClient from "./edit-form-client";
import { requireAdminPageAccess } from "@/lib/authz";
import {
  isQuestionSubcategoryForCategory,
  type QuestionSubcategory,
} from "@/lib/constants/question-categories";
import { parsePositiveIntId } from "@/lib/validation";

interface EditQuestionPageProps {
  params: Promise<{ id: string; questionId: string }>;
}

export const dynamic = "force-dynamic";

export default async function EditQuestionPage({ params }: EditQuestionPageProps) {
  await requireAdminPageAccess();

  const resolvedParams = await params;
  const packageId = parsePositiveIntId(resolvedParams.id);
  const questionId = parsePositiveIntId(resolvedParams.questionId);
  if (!packageId || !questionId) {
    notFound();
  }

  // Ambil data soal yang spesifik dari database
  const [questionData] = await db
    .select()
    .from(questions)
    .where(eq(questions.id, questionId))
    .limit(1);

  // Jika soal tidak ditemukan, lempar langsung ke halaman 404
  if (!questionData || questionData.packageId !== packageId) {
    notFound();
  }

  const kategori = questionData.kategori as "TWK" | "TIU" | "TKP";
  const storedSubcategory = questionData.subkategori;
  const subkategori: QuestionSubcategory | "" = storedSubcategory && isQuestionSubcategoryForCategory(kategori, storedSubcategory)
    ? storedSubcategory
    : "";

  // Definisikan tipe aman untuk struktur JSONB pilihan jawaban
  type PilihanStruktur = {
    opsi: "A" | "B" | "C" | "D" | "E";
    teks: string;
    poin: number;
    imageUrl?: string | null;
    imageAlt?: string | null;
  }[];

  // Lempar data lama ke sisi Client Form Component sebagai initial values
  const initialData = {
    id: questionData.id,
    packageId: questionData.packageId,
    kategori,
    subkategori,
    pertanyaan: questionData.pertanyaan,
    imageUrl: questionData.imageUrl,
    imageAlt: questionData.imageAlt,
    pembahasan: questionData.pembahasan,
    pilihan: questionData.pilihan as PilihanStruktur,
    hasLegacyGeneratorData: questionData.isFigural === true && !questionData.imageUrl,
  };

  return <EditQuestionFormClient initialData={initialData} />;
}
