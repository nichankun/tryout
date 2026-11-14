"use client";

/**
 * app/admin/packages/[id]/columns.tsx
 * * Definisi Matriks Kolom Data Table Manifes Daftar Soal Paket Tryout.
 * Terintegrasi dengan Server Action penghapusan otomatis dan navigasi edit.
 */

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ArrowUpDown, MoreHorizontal, Pencil, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useParams, useRouter } from "next/navigation";
import { deleteQuestionAction } from "@/lib/actions/questions";
import { toast } from "sonner";
import Link from "next/link"; // ✅ Menambahkan import Link untuk navigasi internal Next.js
import { Checkbox } from "@/components/ui/checkbox";
import type { QuestionSubcategory } from "@/lib/constants/question-categories";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

// Definisi tipe data baris soal berdasarkan skema database questions
export type QuestionRow = {
  id: number;
  kategori: "TWK" | "TIU" | "TKP";
  subkategori: QuestionSubcategory | null;
  pertanyaan: string;
  pembahasan: string;
};

// ── SUB-KOMPONEN KHUSUS KHUSUS MENANGANI AKSI BARIS (Safe Hooks) ──
function RowActions({ question }: { question: QuestionRow }) {
  const params = useParams();
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  // Membaca ID paket tujuan langsung dari segmen rute URL aktif secara aman
  const rawId = typeof params.id === "string" ? params.id : "";
  const packageId = parseInt(rawId, 10) || 0;

  const handleDelete = () => {
    setDeleteError(null);
    startTransition(async () => {
      try {
        const result = await deleteQuestionAction(question.id, packageId);
        if (!result.success) {
          setDeleteError(result.error ?? "Gagal menghapus soal.");
        } else {
          setDeleteOpen(false);
          if (result.warning) toast.warning(result.warning);
          else toast.success("Soal berhasil dihapus.");
          router.refresh();
        }
      } catch {
        setDeleteError("Terjadi kendala saat menghapus soal. Coba lagi.");
      }
    });
  };

  return (
    <>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          disabled={isPending}
          className="h-8 w-8 p-0 cursor-pointer disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : (
            <>
              <span className="sr-only">Buka menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-card border-border">
        <DropdownMenuLabel>Aksi Soal</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {/* Navigasi Trigger Edit */}
        {/* ✅ Menggunakan asChild dan mengarahkan href ke folder edit soal yang dinamis */}
        <DropdownMenuItem asChild className="gap-2 cursor-pointer">
          <Link href={`/admin/packages/${packageId}/edit/${question.id}`}>
            <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
            Edit Soal
          </Link>
        </DropdownMenuItem>
        
        {/* Trigger Eksekusi Hapus Data */}
        <DropdownMenuItem 
          onSelect={() => {
            setDeleteError(null);
            setDeleteOpen(true);
          }}
          className="gap-2 cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive font-medium"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Hapus Soal
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>

    <AlertDialog
      open={deleteOpen}
      onOpenChange={(nextOpen) => {
        if (isPending) return;
        setDeleteOpen(nextOpen);
        if (!nextOpen) {
          setDeleteError(null);
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus soal #{question.id}?</AlertDialogTitle>
          <AlertDialogDescription>
            Soal {question.kategori} ini akan dihapus permanen. Jawaban per soal yang tersimpan ikut
            terhapus, sedangkan skor ringkasan riwayat tetap ada. Gambar hanya dihapus dari storage
            jika tidak digunakan soal lain.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {deleteError && <p role="alert" className="text-sm font-medium text-destructive">{deleteError}</p>}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={(event) => {
              event.preventDefault();
              handleDelete();
            }}
          >
            {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Trash2 aria-hidden />}
            {isPending ? "Menghapus…" : "Hapus Soal"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    </>
  );
}

// ==========================================
// KONFIGURASI MATRIKS KOLOM UTAMA
// ==========================================
export const columns: ColumnDef<QuestionRow>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        aria-label="Pilih semua soal di halaman ini"
        checked={table.getIsAllPageRowsSelected() ? true : table.getIsSomePageRowsSelected() ? "indeterminate" : false}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(value === true)}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        aria-label={`Pilih soal #${row.original.id}`}
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(value === true)}
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "id",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="hover:bg-transparent p-0 font-semibold gap-1 text-foreground cursor-pointer"
      >
        No.
        <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
      </Button>
    ),
    cell: ({ row, table }) => {
      const visibleRows = table.getRowModel().rows;
      const visibleIndex = visibleRows.findIndex((visibleRow) => visibleRow.id === row.id);
      const pageOffset = table.getState().pagination.pageIndex * table.getState().pagination.pageSize;
      const displayNumber = pageOffset + visibleIndex + 1;

      return (
        <span
          className="font-mono text-xs font-bold text-muted-foreground"
          title={`ID soal: #${row.original.id}`}
          aria-label={`Nomor ${displayNumber}, ID soal ${row.original.id}`}
        >
          {displayNumber}
        </span>
      );
    },
  },
  {
    accessorKey: "kategori",
    header: "Kategori",
    cell: ({ row }) => {
      const kategori = row.getValue("kategori") as "TWK" | "TIU" | "TKP";
      
      const badgeStyles = {
        TWK: "bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 border-blue-500/20",
        TIU: "bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 border-amber-500/20",
        TKP: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 border-emerald-500/20",
      };

      return (
        <div className="flex flex-col items-start gap-1">
          <Badge className={`font-bold border ${badgeStyles[kategori]}`}>
            {kategori}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {row.original.subkategori ?? "Subkategori belum ditentukan"}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "pertanyaan",
    header: "Butir Pertanyaan",
    cell: ({ row }) => {
      const teksPertanyaan = row.getValue("pertanyaan") as string;
      return (
        <span className="text-foreground font-medium line-clamp-2 max-w-md block" title={teksPertanyaan}>
          {teksPertanyaan}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: () => <div className="text-right">Aksi</div>,
    cell: ({ row }) => <div className="text-right"><RowActions question={row.original} /></div>,
  },
];
