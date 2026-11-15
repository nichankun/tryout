"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, AlertCircle, Loader2, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updatePackageAction } from "@/lib/actions/packages";

const EditPackageSchema = z.object({
  title: z.string().trim().min(5, "Judul paket minimal berisi 5 karakter"),
  description: z.string().trim(),
  normalPrice: z.number({ invalid_type_error: "Harga normal wajib berupa angka" }).int("Harga normal harus berupa angka bulat").min(0, "Harga normal tidak boleh negatif"),
  promoPrice: z.number({ invalid_type_error: "Harga promo wajib berupa angka" }).int("Harga promo harus berupa angka bulat").min(0, "Harga promo tidak boleh negatif").nullable(),
}).superRefine((values, context) => {
  if (values.promoPrice !== null && values.promoPrice >= values.normalPrice) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["promoPrice"],
      message: "Harga promo harus lebih rendah daripada harga normal.",
    });
  }
});

type EditPackageValues = z.infer<typeof EditPackageSchema>;

interface EditPackageFormProps {
  initialData: {
    id: number;
    title: string;
    description: string | null;
    price: number;
    originalPrice: number | null;
  };
}

export default function EditPackageForm({ initialData }: EditPackageFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditPackageValues>({
    resolver: zodResolver(EditPackageSchema),
    defaultValues: {
      title: initialData.title,
      description: initialData.description ?? "",
      normalPrice: initialData.originalPrice ?? initialData.price,
      promoPrice: initialData.originalPrice === null ? null : initialData.price,
    },
  });

  function onSubmit(values: EditPackageValues) {
    setErrorMessage(null);
    startTransition(async () => {
      const { normalPrice, promoPrice, ...packageFields } = values;
      const result = await updatePackageAction({
        id: initialData.id,
        ...packageFields,
        price: promoPrice ?? normalPrice,
        originalPrice: promoPrice === null ? null : normalPrice,
      });

      if (!result.success) {
        setErrorMessage(result.error ?? "Gagal memperbarui volume.");
        return;
      }

      router.push("/admin/packages");
      router.refresh();
    });
  }

  return (
    <div className="mx-auto w-full max-w-xl text-foreground antialiased">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-sm"
      >
        <div className="flex items-center gap-4 border-b border-border pb-4">
          <Button asChild variant="outline" size="icon" aria-label="Kembali ke daftar paket">
            <Link href="/admin/packages">
              <ArrowLeft aria-hidden />
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Edit Volume</h1>
            <p className="text-sm text-muted-foreground">Ubah informasi katalog volume tryout.</p>
          </div>
        </div>

        {errorMessage && (
          <div role="alert" className="flex items-center gap-3 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-destructive">
            <AlertCircle className="size-5 shrink-0" aria-hidden />
            <span className="text-sm font-medium">{errorMessage}</span>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="title">Judul Katalog Paket</Label>
          <Input
            id="title"
            placeholder="Contoh: Volume 01: Paket Perdana Premium"
            aria-invalid={Boolean(errors.title)}
            {...register("title")}
          />
          {errors.title && <p className="text-xs font-medium text-destructive">{errors.title.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Deskripsi Singkat</Label>
          <textarea
            id="description"
            rows={4}
            aria-invalid={Boolean(errors.description)}
            className="w-full rounded-none border border-input bg-transparent px-2.5 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20"
            placeholder="Tuliskan detail isi paket tryout..."
            {...register("description")}
          />
          {errors.description && <p className="text-xs font-medium text-destructive">{errors.description.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="normal-price">Harga Normal (Rp)</Label>
          <Input
            id="normal-price"
            type="number"
            min={0}
            step={1}
            aria-invalid={Boolean(errors.normalPrice)}
            {...register("normalPrice", { valueAsNumber: true })}
          />
          {errors.normalPrice && <p className="text-xs font-medium text-destructive">{errors.normalPrice.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="promo-price">Harga Promo (Rp, opsional)</Label>
          <Input
            id="promo-price"
            type="number"
            min={0}
            step={1}
            aria-invalid={Boolean(errors.promoPrice)}
            {...register("promoPrice", { setValueAs: (value) => value === "" ? null : Number(value) })}
          />
          <p className="text-xs text-muted-foreground">Kosongkan jika paket tidak sedang promo. Harga promo harus lebih rendah dari harga normal.</p>
          {errors.promoPrice && <p className="text-xs font-medium text-destructive">{errors.promoPrice.message}</p>}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => router.push("/admin/packages")}
          >
            Batal
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
            {isPending ? "Menyimpan…" : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </div>
  );
}
