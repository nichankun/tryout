"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type OrderStatusValue = "pending" | "paid" | "failed" | "partially_refunded" | "refunded" | "disputed";

interface OrderState {
  id: string;
  status: OrderStatusValue;
  amount: number;
  paidAt: string | null;
  reconciliationRequired: boolean;
  packageTitle: string;
}

interface OrderStatusProps {
  orderId: string;
  packageId: number;
  initialOrder: OrderState;
}

const formatter = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export function OrderStatus({ orderId, packageId, initialOrder }: OrderStatusProps) {
  const [order, setOrder] = useState(initialOrder);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const refreshStatus = useCallback(async (syncMidtrans = false) => {
    try {
      const syncQuery = syncMidtrans ? "?sync=1" : "";
      const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}${syncQuery}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Status pembayaran belum dapat diperiksa.");
      setOrder(await response.json() as OrderState);
      setError(null);
    } catch {
      setError("Status belum dapat diperbarui. Coba periksa lagi beberapa saat lagi.");
    }
  }, [orderId]);

  const checkStatus = useCallback(async (syncMidtrans = false) => {
    setIsChecking(true);
    try {
      await refreshStatus(syncMidtrans);
    } finally {
      setIsChecking(false);
    }
  }, [refreshStatus]);

  useEffect(() => {
    if (order.status !== "pending" && !order.reconciliationRequired) return;
    const initialCheck = window.setTimeout(() => void refreshStatus(true), 0);
    let pollCount = 0;
    const interval = window.setInterval(() => {
      pollCount += 1;
      void refreshStatus(pollCount % 6 === 0);
    }, 5000);
    return () => {
      window.clearTimeout(initialCheck);
      window.clearInterval(interval);
    };
  }, [refreshStatus, order.status, order.reconciliationRequired]);

  const isPaid = order.status === "paid";
  const hasAccess = isPaid || order.status === "partially_refunded";
  const isReconciling = order.reconciliationRequired;
  const isFailed = (order.status === "failed" && !isReconciling) || order.status === "refunded";
  const isDisputed = order.status === "disputed";
  const isClosed = isFailed || isDisputed;
  const statusTitle = isReconciling
    ? "Memastikan status pembayaran"
    : isPaid
    ? "Pembayaran berhasil"
    : order.status === "partially_refunded"
      ? "Pembayaran dikembalikan sebagian"
      : order.status === "refunded"
        ? "Pembayaran dikembalikan"
        : isDisputed
          ? "Pembayaran sedang ditinjau"
          : isFailed
            ? "Pembayaran belum berhasil"
            : "Menunggu konfirmasi pembayaran";
  const statusDescription = isReconciling
    ? "Midtrans masih melaporkan transaksi ini dalam proses. Kami sedang mencocokkan statusnya sebelum kamu mencoba membayar lagi."
    : hasAccess
    ? order.status === "partially_refunded"
      ? "Akses paket tetap tersedia setelah pengembalian sebagian."
      : "Akses paket sudah dibuka untuk akun kamu."
    : order.status === "refunded"
      ? "Akses paket dihentikan karena pembayaran dikembalikan. Kamu dapat membeli paket lagi jika diperlukan."
      : isDisputed
        ? "Akses paket dihentikan sementara selama status pembayaran ditinjau. Hubungi bantuan jika kamu merasa ini keliru."
        : isFailed
          ? "Transaksi gagal atau kedaluwarsa. Kamu dapat mencoba checkout lagi."
          : "Halaman ini akan memperbarui status secara otomatis setelah Midtrans mengonfirmasi transaksi.";

  return (
    <Card className="mx-auto w-full max-w-xl gap-0 rounded-2xl border border-sky-100 bg-white p-0 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.2)] ring-0">
      <CardHeader className="px-6 pb-4 pt-6 text-center">
        <div className={`mx-auto mb-3 flex size-14 items-center justify-center rounded-2xl ${hasAccess ? "bg-teal-50 text-teal-600" : isClosed ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"}`}>
          {hasAccess ? <CheckCircle2 className="size-7" /> : isClosed ? <AlertCircle className="size-7" /> : <Loader2 className="size-7 animate-spin" />}
        </div>
        <CardTitle className="text-lg font-semibold text-slate-800">{statusTitle}</CardTitle>
        <p className="mt-1 text-sm text-slate-500">{statusDescription}</p>
      </CardHeader>
      <CardContent className="space-y-4 px-6 pb-6">
        <dl className="space-y-2.5 rounded-xl border border-sky-100 bg-[#F7FBFE] p-4 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-slate-500">Paket</dt><dd className="text-right font-semibold text-slate-800">{order.packageTitle}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-slate-500">Nominal</dt><dd className="font-mono font-bold tabular-nums text-slate-800">{formatter.format(order.amount)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-slate-500">Order ID</dt><dd className="font-mono text-xs text-slate-600">{order.id}</dd></div>
        </dl>
        {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
        <div className="flex flex-col gap-2 sm:flex-row">
          {hasAccess ? (
            <Button asChild className="h-10 flex-1 rounded-xl bg-[#269DD8] font-semibold text-white hover:bg-[#1A8CC8]"><Link href={`/tryout/${packageId}`}>Mulai tryout</Link></Button>
          ) : isFailed ? (
            <Button asChild className="h-10 flex-1 rounded-xl bg-[#269DD8] font-semibold text-white hover:bg-[#1A8CC8]"><Link href={`/checkout/${packageId}`}>Coba bayar lagi</Link></Button>
          ) : isDisputed ? (
            <Button asChild variant="outline" className="h-10 flex-1 rounded-xl border-sky-200 text-[#1270A0] hover:bg-[#269DD8]/8"><Link href="/bantuan">Hubungi bantuan</Link></Button>
          ) : (
            <Button onClick={() => void checkStatus(true)} disabled={isChecking} variant="outline" className="h-10 flex-1 rounded-xl border-sky-200 text-[#1270A0] hover:bg-[#269DD8]/8">
              {isChecking ? <Loader2 className="mr-2 size-4 animate-spin" /> : <RefreshCw className="mr-2 size-4" />}
              Periksa status
            </Button>
          )}
          <Button asChild variant="ghost" className="h-10 flex-1 rounded-xl text-slate-600 hover:bg-[#F7FBFE] hover:text-[#1270A0]"><Link href="/dashboard/paket">Kembali ke paket</Link></Button>
        </div>
      </CardContent>
    </Card>
  );
}
