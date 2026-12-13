import Link from "next/link";
import { BrandLogo } from "@/components/brand/brand-logo";
import { getLegalConfig } from "@/lib/legal-config";

interface PolicyPageProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

function formatEffectiveDate(rawDate: string): string | null {
  if (!rawDate) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) return rawDate;
  const parsed = new Date(`${rawDate}T00:00:00.000Z`);
  if (!Number.isFinite(parsed.getTime())) return rawDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function PolicyPage({ title, description, children }: PolicyPageProps) {
  const legal = getLegalConfig();
  const formattedDate = formatEffectiveDate(legal.effectiveDate);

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
      <article className="container mx-auto max-w-3xl px-4 py-10 md:px-6 md:py-14">
        <h1 className="text-3xl font-bold tracking-tight text-purple-950">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Pengelola: <span className="font-medium text-foreground">{legal.operatorName}</span>
          {formattedDate ? ` · Berlaku sejak: ${formattedDate}` : null}
        </p>
        <div className="mt-8 space-y-8 text-sm leading-7 text-foreground/90">{children}</div>
        <section className="mt-10 rounded-2xl border border-purple-100 bg-card p-5" aria-label="Kontak pengaduan">
          <h2 className="font-semibold text-purple-950">Kontak dan pengaduan</h2>
          <address className="mt-2 space-y-1 not-italic text-sm leading-6 text-muted-foreground">
            <p className="font-medium text-foreground">{legal.operatorName}</p>
            {legal.contactAddress ? <p>{legal.contactAddress}</p> : null}
            {legal.supportEmail ? (
              <p>
                Email:{" "}
                <a className="text-primary underline underline-offset-2" href={`mailto:${legal.supportEmail}`}>
                  {legal.supportEmail}
                </a>
              </p>
            ) : null}
            {legal.supportPhone ? (
              <p>
                Telepon/WhatsApp:{" "}
                <a className="text-primary underline underline-offset-2" href={`tel:${legal.supportPhone}`}>
                  {legal.supportPhone}
                </a>
              </p>
            ) : null}
          </address>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Sertakan email akun dan ID pesanan bila pengaduan terkait akses atau transaksi. Jangan pernah mengirim kata sandi, PIN, atau kode OTP.
          </p>
        </section>
        <nav className="mt-12 flex flex-wrap gap-x-5 gap-y-2 border-t border-purple-100 pt-6 text-sm text-muted-foreground" aria-label="Kebijakan lainnya">
          <Link href="/syarat-ketentuan" className="hover:text-foreground">Syarat dan ketentuan</Link>
          <Link href="/kebijakan-privasi" className="hover:text-foreground">Privasi</Link>
          <Link href="/bantuan" className="hover:text-foreground">Bantuan</Link>
        </nav>
      </article>
    </main>
  );
}
