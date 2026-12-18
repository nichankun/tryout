import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { orders } from "@/db/database/schema";
import { OrderStatus } from "@/components/checkout/order-status";
import { parsePositiveIntId } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface ConfirmationPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ orderId?: string }>;
}

export const metadata: Metadata = { title: "Status Pembayaran" };

export default async function PaymentConfirmationPage({ params, searchParams }: ConfirmationPageProps) {
  const [routeParams, query, session] = await Promise.all([params, searchParams, auth()]);
  const packageId = parsePositiveIntId(routeParams.id);
  if (!packageId || !query.orderId || query.orderId.length > 64) notFound();

  if (!session?.user?.id) redirect(`/login?callbackUrl=/checkout/${packageId}/konfirmasi`);

  const order = await db.query.orders.findFirst({
    where: and(eq(orders.id, query.orderId), eq(orders.packageId, packageId), eq(orders.userId, session.user.id)),
    columns: { id: true, status: true, amount: true, paidAt: true, reconciliationRequired: true },
    with: { package: { columns: { title: true } } },
  });
  if (!order) notFound();

  return (
    <main className="min-h-screen bg-[#F4F9FD] px-4 py-12">
      <div className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center">
        <OrderStatus
          orderId={order.id}
          packageId={packageId}
          initialOrder={{
            id: order.id,
            status: order.status,
            amount: order.amount,
            paidAt: order.paidAt?.toISOString() ?? null,
            reconciliationRequired: order.reconciliationRequired,
            packageTitle: order.package?.title ?? "Paket Tryout",
          }}
        />
      </div>
    </main>
  );
}
