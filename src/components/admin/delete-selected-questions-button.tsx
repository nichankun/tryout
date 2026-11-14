"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteSelectedQuestionsAction } from "@/lib/actions/questions";

interface DeleteSelectedQuestionsButtonProps {
  packageId: number;
  packageTitle: string;
  questionIds: number[];
  onDeleted: () => void;
}

export function DeleteSelectedQuestionsButton({
  packageId,
  packageTitle,
  questionIds,
  onDeleted,
}: DeleteSelectedQuestionsButtonProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();
  const questionCount = questionIds.length;

  function resetDialog() {
    setError(null);
  }

  function handleDelete() {
    resetDialog();
    startTransition(async () => {
      const result = await deleteSelectedQuestionsAction(packageId, questionIds);
      if (!result.success) {
        setError(result.error ?? "Gagal menghapus soal terpilih.");
        return;
      }

      onDeleted();
      setOpen(false);
      if (result.warning) toast.warning(result.warning);
      else toast.success(`${result.deletedCount.toLocaleString("id-ID")} soal berhasil dihapus.`);
      router.refresh();
    });
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isPending) return;
        setOpen(nextOpen);
        if (!nextOpen) resetDialog();
      }}
    >
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm" className="h-9 gap-2">
          <Trash2 className="size-4" aria-hidden />
          Hapus {questionCount} Soal Terpilih
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus {questionCount} soal?</AlertDialogTitle>
          <AlertDialogDescription>
            <span className="font-semibold text-foreground">{questionCount.toLocaleString("id-ID")} soal</span> dari paket{" "}
            <span className="font-semibold text-foreground">“{packageTitle}”</span> akan dihapus permanen.
            Jawaban per soal ikut terhapus, sedangkan skor ringkasan riwayat tetap ada. Gambar hanya
            dihapus dari storage jika tidak digunakan soal lain.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending || questionCount === 0}
            onClick={(event) => {
              event.preventDefault();
              handleDelete();
            }}
          >
            {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Trash2 className="size-4" aria-hidden />}
            {isPending ? "Menghapus…" : `Hapus ${questionCount.toLocaleString("id-ID")} Soal`}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
