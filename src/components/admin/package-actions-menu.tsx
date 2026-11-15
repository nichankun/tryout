"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, MoreHorizontal, Pencil, Power, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import Link from "next/link";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deletePackageAction, setPackageActiveAction } from "@/lib/actions/packages";

interface PackageActionsMenuProps {
  packageId: number;
  packageTitle: string;
  questionCount: number;
  isActive: boolean;
}

export function PackageActionsMenu({
  packageId,
  packageTitle,
  questionCount,
  isActive,
}: PackageActionsMenuProps) {
  const router = useRouter();
  const [statusDialogOpen, setStatusDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [statusError, setStatusError] = React.useState<string | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();
  const nextIsActive = !isActive;

  function changePackageStatus() {
    setStatusError(null);
    startTransition(async () => {
      const result = await setPackageActiveAction(packageId, nextIsActive);
      if (!result.success) {
        setStatusError(result.error ?? "Status paket gagal diubah.");
        return;
      }

      setStatusDialogOpen(false);
      toast.success(
        nextIsActive
          ? "Paket diaktifkan dan kembali tampil di katalog."
          : "Paket dinonaktifkan. Pembelian baru dihentikan.",
      );
      router.refresh();
    });
  }

  function deletePackage() {
    setDeleteError(null);
    startTransition(async () => {
      try {
        const result = await deletePackageAction(packageId);
        if (!result.success) {
          setDeleteError(result.error ?? "Gagal menghapus paket.");
          return;
        }

        setDeleteDialogOpen(false);
        if (result.warning) toast.warning(result.warning);
        else toast.success("Paket berhasil dihapus.");
        router.refresh();
      } catch {
        setDeleteError("Terjadi kendala saat menghapus paket. Coba lagi.");
      }
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Aksi paket ${packageTitle}`}
            disabled={isPending}
          >
            {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <MoreHorizontal aria-hidden />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="bg-card border-border">
          <DropdownMenuLabel>Aksi Paket</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild className="gap-2 cursor-pointer">
            <Link href={`/admin/packages/${packageId}/edit`}>
              <Pencil className="size-4" aria-hidden />
              Edit Volume
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => {
              setStatusError(null);
              setStatusDialogOpen(true);
            }}
            className="gap-2 cursor-pointer"
          >
            <Power className="size-4" aria-hidden />
            {isActive ? "Nonaktifkan Paket" : "Aktifkan Paket"}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={isActive}
            onSelect={() => {
              setDeleteError(null);
              setDeleteDialogOpen(true);
            }}
            className="gap-2 cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive"
          >
            <Trash2 className="size-4" aria-hidden />
            {isActive ? "Nonaktifkan dahulu untuk menghapus" : "Hapus Paket"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={statusDialogOpen}
        onOpenChange={(open) => {
          if (isPending) return;
          setStatusDialogOpen(open);
          if (!open) setStatusError(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{isActive ? "Nonaktifkan paket?" : "Aktifkan paket?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {isActive ? (
                <>
                  <span className="font-semibold text-foreground">“{packageTitle}”</span> akan
                  disembunyikan dari katalog dan pembelian baru dihentikan. Peserta yang sudah memiliki
                  akses tetap dapat mengerjakan paket.
                </>
              ) : (
                <>
                  <span className="font-semibold text-foreground">“{packageTitle}”</span> akan
                  ditampilkan kembali di katalog dan dapat dibeli lagi.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {statusError && <p role="alert" className="text-sm font-medium text-destructive">{statusError}</p>}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Batal</AlertDialogCancel>
            <AlertDialogAction
              variant={isActive ? "destructive" : "default"}
              disabled={isPending}
              onClick={(event) => {
                event.preventDefault();
                changePackageStatus();
              }}
            >
              {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Power aria-hidden />}
              {isPending ? "Menyimpan…" : isActive ? "Nonaktifkan Paket" : "Aktifkan Paket"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (isPending) return;
          setDeleteDialogOpen(open);
          if (!open) setDeleteError(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus paket “{packageTitle}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Paket nonaktif ini dan {questionCount.toLocaleString("id-ID")} soal di dalamnya akan dihapus permanen.
              Semua transaksi, akses pembelian, sesi/jawaban, serta riwayat dan hasil pengerjaan yang terkait juga
              akan dihapus. Gambar yang tidak lagi dipakai ikut dihapus dari storage. ID volume berikutnya tetap
              berlanjut dan tidak digunakan ulang.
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
                deletePackage();
              }}
            >
              {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Trash2 aria-hidden />}
              {isPending ? "Menghapus…" : "Hapus Paket"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
