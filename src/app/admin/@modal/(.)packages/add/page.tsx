import AddPackagePage from "@/app/admin/packages/add/page";
import { FloatingPackageDialog } from "@/components/admin/floating-package-dialog";

export default function AddPackageModalPage() {
  return (
    <FloatingPackageDialog
      title="Tambah Paket Tryout"
      description="Buat volume baru dengan judul, deskripsi, dan tarif paket."
    >
      <AddPackagePage />
    </FloatingPackageDialog>
  );
}
