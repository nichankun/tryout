"use client";

/**
 * app/admin/packages/add/page.tsx
 */

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createPackageAction } from "@/lib/actions/packages";
import { ArrowLeft, Save, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";

const FormPackageSchema = z.object({
  title: z.string().min(5, "Judul paket minimal berisi 5 karakter"),
  description: z.string().min(5, "Deskripsi minimal berisi 5 karakter"),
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

type FormValues = z.infer<typeof FormPackageSchema>;

export default function AddPackagePage() {
  const router = useRouter();
  const [isPending, setIsPending] = React.useTransition();
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(FormPackageSchema),
    defaultValues: { title: "", description: "", normalPrice: 0, promoPrice: null },
  });

  const onSubmit = (values: FormValues) => {
    setErrorMsg(null);
    setIsPending(async () => {
      const { normalPrice, promoPrice, ...packageFields } = values;
      const result = await createPackageAction({
        ...packageFields,
        price: promoPrice ?? normalPrice,
        originalPrice: promoPrice === null ? null : normalPrice,
      });
      if (!result.success) {
        setErrorMsg(result.error ?? "Gagal membuat paket.");
        return;
      }
      router.push("/admin/packages");
    });
  };

  return (
    <div className="mx-auto w-full max-w-xl text-foreground antialiased">
      <form onSubmit={handleSubmit(onSubmit)} className="bg-card border border-border rounded-xl p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-4 border-b border-border pb-4">
          <Link href="/admin/packages" aria-label="Kembali ke daftar paket" className="p-2 border border-border bg-background rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Tambah Paket Tryout</h1>
            <p className="text-xs text-muted-foreground">Membuat volume bundel katalog baru untuk simulasi ujian.</p>
          </div>
        </div>

        {errorMsg && (
          <div role="alert" className="p-4 rounded-xl border bg-destructive/10 border-destructive/20 text-destructive flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="text-sm font-medium">{errorMsg}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-sm font-semibold">Judul Katalog Paket</label>
          <input {...register("title")} placeholder="Contoh: Volume 01: Paket Perdana Premium" className="w-full h-10 px-3 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
          {errors.title && <p className="text-xs text-destructive font-medium">{errors.title.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-semibold">Deskripsi Singkat</label>
          <textarea {...register("description")} rows={3} placeholder="Tuliskan detail info isi paket tryout..." className="w-full p-3 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
          {errors.description && <p className="text-xs text-destructive font-medium">{errors.description.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="normal-price" className="text-sm font-semibold">Harga Normal (Rp)</label>
          <input id="normal-price" type="number" min={0} step={1} {...register("normalPrice", { valueAsNumber: true })} className="w-full h-10 px-3 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
          {errors.normalPrice && <p className="text-xs text-destructive font-medium">{errors.normalPrice.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="promo-price" className="text-sm font-semibold">Harga Promo (Rp, opsional)</label>
          <input id="promo-price" type="number" min={0} step={1} {...register("promoPrice", { setValueAs: (value) => value === "" ? null : Number(value) })} className="w-full h-10 px-3 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
          <p className="text-xs text-muted-foreground">Kosongkan jika paket tidak sedang promo. Harga promo harus lebih rendah dari harga normal.</p>
          {errors.promoPrice && <p className="text-xs text-destructive font-medium">{errors.promoPrice.message}</p>}
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={isPending} className="h-10 px-5 bg-primary text-primary-foreground font-semibold rounded-xl text-sm shadow-sm hover:opacity-90 flex items-center gap-2 transition-opacity disabled:opacity-50 cursor-pointer">
            {isPending ? <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</> : <><Save className="w-4 h-4" /> Simpan Paket</>}
          </button>
        </div>
      </form>
    </div>
  );
}
