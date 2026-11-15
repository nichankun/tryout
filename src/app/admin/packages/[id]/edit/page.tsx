import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { tryoutPackages } from "@/db/database/schema";
import { requireAdminPageAccess } from "@/lib/authz";
import EditPackageForm from "./edit-package-form";

interface EditPackagePageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-dynamic";

export default async function EditPackagePage({ params }: EditPackagePageProps) {
  await requireAdminPageAccess();

  const { id } = await params;
  const packageId = Number(id);
  if (!Number.isSafeInteger(packageId) || packageId <= 0) notFound();

  const [currentPackage] = await db
    .select({
      id: tryoutPackages.id,
      title: tryoutPackages.title,
      description: tryoutPackages.description,
      price: tryoutPackages.price,
      originalPrice: tryoutPackages.originalPrice,
    })
    .from(tryoutPackages)
    .where(eq(tryoutPackages.id, packageId))
    .limit(1);

  if (!currentPackage) notFound();

  return <EditPackageForm initialData={currentPackage} />;
}
