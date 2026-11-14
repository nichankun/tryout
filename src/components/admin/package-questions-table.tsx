"use client";

import { DataTable } from "@/components/admin/data-table";
import { DeleteSelectedQuestionsButton } from "@/components/admin/delete-selected-questions-button";
import { columns, type QuestionRow } from "@/app/admin/packages/[id]/columns";

interface PackageQuestionsTableProps {
  packageId: number;
  packageTitle: string;
  questions: QuestionRow[];
}

export function PackageQuestionsTable({ packageId, packageTitle, questions }: PackageQuestionsTableProps) {
  return (
    <DataTable
      columns={columns}
      data={questions}
      searchKey="pertanyaan"
      searchPlaceholder="Cari berdasarkan potongan teks pertanyaan..."
      enableRowSelection
      selectionActions={(selectedRows, clearSelection) => (
        <DeleteSelectedQuestionsButton
          packageId={packageId}
          packageTitle={packageTitle}
          questionIds={selectedRows.map((question) => question.id)}
          onDeleted={clearSelection}
        />
      )}
    />
  );
}
