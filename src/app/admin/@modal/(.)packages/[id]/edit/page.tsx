import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { tryoutPackages } from "@/db/database/schema";
import { FloatingPackageDialog } from "@/components/admin/floating-package-dialog";
import EditPackageForm from "@/app/admin/packages/[id]/edit/edit-package-form";
import { requireAdminPageAccess } from "@/lib/authz";
import { parsePositiveIntId } from "@/lib/validation";

interface EditPackageModalPageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-dynamic";

export default async function EditPackageModalPage({ params }: EditPackageModalPageProps) {
  await requireAdminPageAccess();

  const { id } = await params;
  const packageId = parsePositiveIntId(id);
  if (!packageId) notFound();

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

  return (
    <FloatingPackageDialog
      title="Edit Volume"
      description="Ubah judul, deskripsi, atau harga volume tryout."
    >
      <EditPackageForm initialData={currentPackage} />
    </FloatingPackageDialog>
  );
}
