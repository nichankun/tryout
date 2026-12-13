import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getLegalConfig } from "@/lib/legal-config";
import { createPublicPageMetadata } from "@/lib/seo";

export const metadata = createPublicPageMetadata({
  title: "Bantuan Pelanggan",
  description:
    "Hubungi tim bantuan ASNPedia untuk kendala akun, akses paket latihan SKD CPNS, materi, dan transaksi.",
  path: "/bantuan",
});

export default function HelpPage() {
  const contact = getLegalConfig();

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-purple-100 bg-white">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" aria-label="ASNPedia, beranda">
            <BrandLogo className="gap-2" markClassName="size-7" textClassName="text-lg" />
          </Link>
          <Link href="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            Kembali ke beranda
          </Link>
        </div>
      </header>

      <div className="container mx-auto max-w-2xl px-4 py-10 md:px-6 md:py-14">
        <Card className="w-full rounded-2xl border-purple-100 shadow-sm">
          <CardHeader>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Layanan Pelanggan</p>
            <h1 className="font-heading text-2xl font-medium text-purple-950">Bantuan pelanggan</h1>
            <p className="text-sm leading-6 text-muted-foreground">
              Kami membantu kendala akun, akses paket, materi, dan transaksi. Sertakan email akun serta ID pesanan agar laporan lebih cepat ditangani.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <section className="space-y-2" aria-label="Kontak pengelola">
              <h2 className="text-sm font-semibold text-purple-950">Kontak pengelola</h2>
              <p className="text-sm font-medium text-foreground">{contact.operatorName}</p>
              {contact.contactAddress ? (
                <p className="text-sm text-muted-foreground">{contact.contactAddress}</p>
              ) : null}
              <div className="flex flex-wrap gap-2.5 pt-2">
                {contact.supportEmail ? (
                  <Button asChild variant="outline" className="h-auto rounded-xl px-4 py-2.5">
                    <a href={`mailto:${contact.supportEmail}`}>
                      <Mail className="mr-2 h-4 w-4 text-primary" aria-hidden="true" />
                      <span>{contact.supportEmail}</span>
                    </a>
                  </Button>
                ) : null}
                {contact.supportPhone ? (
                  <Button asChild variant="outline" className="h-auto rounded-xl px-4 py-2.5">
                    <a href={`tel:${contact.supportPhone}`}>
                      <Phone className="mr-2 h-4 w-4 text-primary" aria-hidden="true" />
                      <span>{contact.supportPhone}</span>
                    </a>
                  </Button>
                ) : null}
              </div>
            </section>

            <section className="rounded-xl bg-purple-50 p-4">
              <h2 className="text-sm font-semibold text-purple-950">Prosedur dan waktu penanganan</h2>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground">
                <li>Kirim email akun, ID pesanan bila terkait transaksi, waktu kejadian, serta langkah yang sudah dicoba.</li>
                <li>Jangan sertakan kata sandi, PIN, CVV, atau kode OTP.</li>
                <li>Kami menargetkan tanggapan awal dalam 2 hari kerja dan penyelesaian dalam 5 hari kerja. Bila pemeriksaan butuh waktu tambahan, pembaruan status akan dikirimkan ke email akun.</li>
              </ol>
            </section>

            <nav className="flex flex-wrap gap-x-5 gap-y-2 border-t border-purple-100 pt-4 text-sm text-muted-foreground" aria-label="Tautan kebijakan">
              <Link className="text-primary hover:underline underline-offset-2" href="/syarat-ketentuan">Syarat dan ketentuan</Link>
              <Link className="text-primary hover:underline underline-offset-2" href="/kebijakan-privasi">Privasi</Link>
              <Link className="hover:text-foreground" href="/">Beranda</Link>
            </nav>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
