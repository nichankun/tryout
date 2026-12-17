import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { asc, count, eq } from "drizzle-orm";
import {
  ArrowRight,
  BookOpenCheck,
  ChartNoAxesColumnIncreasing,
  ChevronRight,
  Clock3,
  Layers,
  Mail,
  Phone,
  Target,
} from "lucide-react";
import { db } from "@/db";
import { questions, tryoutPackages } from "@/db/database/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { SERVICE_FEE } from "@/lib/constants/billing";
import { TIMER_CONFIG } from "@/types/tryout";
import { BrandLogo } from "@/components/brand/brand-logo";
import { HeroCatPreview } from "@/components/landing/hero-cat-preview";
import { getLegalConfig } from "@/lib/legal-config";
import { createPublicPageMetadata, SITE_DESCRIPTION, SITE_URL } from "@/lib/seo";
import { getDiscountPercentage } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const homeTitle = "Tryout SKD CPNS Online";

export const metadata = createPublicPageMetadata({
  title: homeTitle,
  description: SITE_DESCRIPTION,
  path: "/",
});

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "ASNPedia",
      url: SITE_URL,
      logo: `${SITE_URL}/asnpedia-mark.svg`,
      description: SITE_DESCRIPTION,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "ASNPedia",
      url: SITE_URL,
      inLanguage: "id-ID",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

const currency = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const learningSteps = [
  {
    number: "01",
    icon: Target,
    title: "Pilih paket SKD",
    description: "TWK, TIU, dan TKP terkurasi dalam satu paket tryout.",
  },
  {
    number: "02",
    icon: Clock3,
    title: "Kerjakan simulasi",
    description: "Latihan berbatas waktu sesuai alur ujian CAT.",
  },
  {
    number: "03",
    icon: ChartNoAxesColumnIncreasing,
    title: "Pelajari progres",
    description: "Lihat skor akhir dan pembahasan tiap soal.",
  },
];

const landingPackageCovers = [
  {
    image: "/package-covers/landing-nalar-blue.webp",
    alt: "Balok dan bentuk geometri transparan dalam nuansa biru",
  },
  {
    image: "/package-covers/landing-fokus-blue.webp",
    alt: "Lingkaran fokus dan jalur cahaya keemasan",
  },
  {
    image: "/package-covers/landing-progres-blue.webp",
    alt: "Tangga progres dengan pita biru dan titik mint",
  },
] as const;

export default async function HomePage() {
  const packageStats = await db
    .select({
      id: tryoutPackages.id,
      title: tryoutPackages.title,
      description: tryoutPackages.description,
      price: tryoutPackages.price,
      originalPrice: tryoutPackages.originalPrice,
      questionCount: count(questions.id),
    })
    .from(tryoutPackages)
    .leftJoin(questions, eq(questions.packageId, tryoutPackages.id))
    .where(eq(tryoutPackages.isActive, true))
    .groupBy(
      tryoutPackages.id,
      tryoutPackages.title,
      tryoutPackages.description,
      tryoutPackages.price,
      tryoutPackages.originalPrice,
    )
    .orderBy(asc(tryoutPackages.id));
  const availablePackages = packageStats.filter((pkg) => pkg.questionCount > 0);
  const legal = getLegalConfig();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <Link
        href="#paket"
        className="sr-only z-50 rounded-md bg-white px-4 py-3 font-semibold text-purple-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        Langsung ke paket latihan
      </Link>
      <section id="beranda" className="relative isolate min-h-[100svh] scroll-mt-16 overflow-hidden bg-[linear-gradient(135deg,#1270A0_0%,#1A8CC8_35%,#269DD8_65%,#1E8EC4_100%)] text-white sm:min-h-[760px] lg:min-h-[100svh]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(180deg,rgba(0,0,0,0.08)_0%,transparent_45%,rgba(0,0,0,0.14)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(rgba(255,255,255,0.16)_1.25px,transparent_1.25px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_78%_74%_at_72%_46%,#000_25%,transparent_84%)]"
        />

        <header className="relative z-20 mx-auto flex h-16 w-full items-center justify-between px-5 pt-0 sm:h-[clamp(5.25rem,7.4vw,7.75rem)] sm:px-10 sm:pt-[clamp(2rem,2.6vw,2.75rem)] lg:px-[5.4vw]">
          <Link href="/" className="relative inline-flex items-center" aria-label="ASNPedia, beranda">
            <BrandLogo
              tone="inverse"
              className="gap-2"
              markClassName="size-8 rounded-[10px] shadow-xs sm:size-9"
              textClassName="text-[clamp(1.35rem,1.8vw,1.65rem)] tracking-[-0.025em]"
            />
          </Link>
          <Link
            href="/login"
            className="inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-bold text-[#269DD8] shadow-sm transition-colors hover:bg-sky-50 hover:text-[#1270A0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A8CC8] sm:h-11 sm:px-6"
          >
            Masuk
          </Link>
        </header>

        <div className="relative z-10 mx-auto flex min-h-[calc(100svh_-_4rem)] w-full items-center px-5 pb-10 pt-4 sm:min-h-[calc(760px_-_clamp(5.25rem,7.4vw,7.75rem))] sm:px-10 sm:pb-12 sm:pt-6 lg:min-h-[calc(100svh_-_7.4vw)] lg:px-[5.4vw] lg:pb-14 lg:pt-2">
          <div className="grid w-full grid-cols-[minmax(0,1fr)] items-center gap-6 sm:gap-8 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.08fr)] lg:gap-10 xl:gap-14">
            <div className="min-w-0 max-w-[560px] xl:max-w-[610px]">
              <p className="mb-[clamp(1rem,1.5vw,1.65rem)] inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/15 px-3.5 py-1.5 text-[clamp(0.72rem,0.85vw,0.88rem)] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-xs">
                SIMULASI CAT · SKD CPNS
              </p>

              <h1 className="text-[clamp(1.9rem,3.1vw,3.5rem)] font-bold leading-[1.14] tracking-[-0.025em] text-white">
                <span className="block">Siapkan Diri Tembus</span>
                <span className="mt-1.5 block pb-[0.08em] text-white">
                  SKD CPNS Lebih Terarah.<span aria-hidden="true" className="hero-caret ml-[0.12em] inline-block h-[0.86em] w-[3px] translate-y-[0.08em] bg-sky-100 align-baseline sm:w-1" />
                </span>
              </h1>

              <p className="mt-5 max-w-[33rem] text-base font-normal leading-7 text-white/90 sm:text-[clamp(1rem,1.15vw,1.125rem)] sm:leading-relaxed">
                Latihan tryout CAT berbasis waktu untuk TWK, TIU, dan TKP dengan soal terkurasi, skor otomatis, dan pembahasan tiap soal agar persiapanmu menuju ASN makin matang.
              </p>

              <div className="mt-6 sm:mt-8">
                <Button asChild className="h-12 w-full max-w-[20rem] rounded-xl bg-white px-7 text-base font-bold text-[#1270A0] shadow-[0_14px_30px_-10px_rgba(10,64,96,0.38)] transition-all hover:-translate-y-0.5 hover:bg-sky-50 hover:text-[#0E5A82] active:bg-sky-100 focus-visible:ring-white sm:h-[clamp(3.15rem,3.5vw,3.6rem)] sm:w-auto sm:min-w-[13rem] sm:rounded-xl sm:text-[clamp(1rem,1.05vw,1.125rem)]">
                  <Link href="#paket">
                    Lihat paket
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
                  </Link>
                </Button>
              </div>

              <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-white/85 sm:mt-6 sm:text-sm">
                <span>110 Soal TWK·TIU·TKP</span>
                <span aria-hidden="true" className="text-sky-200/80">·</span>
                <span>Timer 100 Menit</span>
                <span aria-hidden="true" className="text-sky-200/80">·</span>
                <span>Skor &amp; Pembahasan</span>
              </p>
            </div>

            <HeroCatPreview />
          </div>
        </div>
      </section>

      <section
        id="cara-kerja"
        className="border-t border-sky-100 bg-white py-[clamp(3.5rem,6vw,5.5rem)]"
      >
        <div className="px-5 sm:px-8 lg:pl-[4.5vw] lg:pr-[3.4vw]">
          <div>
            <h2 className="text-[clamp(1.75rem,2.5vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.025em] text-slate-800">
              Dari latihan, jadi <span className="bg-gradient-to-r from-[#1270A0] via-[#1A8CC8] to-[#269DD8] bg-clip-text text-transparent">progres.</span>
            </h2>
            <p className="mt-3 text-[clamp(1rem,1.1vw,1.125rem)] leading-relaxed text-slate-600">
              Tiga langkah ringkas untuk mempersiapkan SKD CPNS secara terukur.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 md:grid-cols-3 md:gap-5 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-stretch lg:gap-4 xl:gap-6">
            {learningSteps.map(({ number, icon: Icon, title, description }, index) => (
              <Fragment key={number}>
                <article className="flex h-full flex-col rounded-2xl border border-sky-100 bg-[#F7FBFE] p-6 shadow-[0_12px_32px_-24px_rgba(18,112,160,0.22)] transition-colors hover:border-[#269DD8]/40 sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-11 items-center justify-center rounded-xl border border-sky-100 bg-white text-[#269DD8] shadow-2xs">
                      <Icon className="h-5 w-5 stroke-[2]" aria-hidden />
                    </span>
                    <span className="rounded-full bg-[#269DD8]/10 px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-[#1270A0]">
                      {number}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold tracking-[-0.015em] text-slate-800 sm:text-xl">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[0.95rem]">
                    {description}
                  </p>
                </article>
                {index < learningSteps.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden items-center justify-center text-[#269DD8]/45 lg:flex"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </div>
                )}
              </Fragment>
            ))}
          </div>
        </div>
      </section>

      <section
        id="paket"
        className="scroll-mt-20 overflow-hidden border-t border-sky-100 bg-[#269DD8]/[0.05] py-[clamp(3.5rem,6vw,5.5rem)]"
      >
        <div className="px-5 sm:px-8 lg:pl-[4.5vw] lg:pr-[3.4vw]">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-[clamp(1.75rem,2.5vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.025em] text-slate-800">
                Pilih paket <span className="bg-gradient-to-r from-[#1270A0] via-[#1A8CC8] to-[#269DD8] bg-clip-text text-transparent">latihanmu</span>
              </h2>
              <p className="mt-3 text-[clamp(1rem,1.1vw,1.125rem)] leading-relaxed text-slate-600">
                Satu paket lengkap untuk latihan SKD.
              </p>
            </div>
            <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-[#269DD8]/25 bg-[#269DD8]/10 px-4 py-2 text-sm font-semibold text-[#1270A0] sm:px-4 sm:py-2.5 sm:text-base md:mb-1">
              <BookOpenCheck className="h-5 w-5 shrink-0 text-[#269DD8]" aria-hidden />
              {availablePackages.length} paket tersedia
            </div>
          </div>

          {availablePackages.length === 0 ? (
              <Card className="mt-8 rounded-2xl border-dashed border-[#269DD8]/30 bg-white sm:mt-12">
              <CardContent className="py-14 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#269DD8]/10 text-[#269DD8]">
                  <BookOpenCheck className="h-6 w-6" aria-hidden />
                </div>
                <h3 className="mt-4 font-bold text-slate-800">Paket latihan sedang disiapkan</h3>
                <p className="mt-1 text-sm text-slate-600">Paket akan muncul di sini setelah tersedia.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="mx-0 mt-8 grid items-stretch gap-4 sm:-mx-[1.1vw] sm:mt-[clamp(2.5rem,5vw,5rem)] sm:gap-6 md:max-lg:grid-cols-2 lg:grid-cols-3 xl:gap-[1.5vw]">
              {availablePackages.map((pkg, index) => {
                const cover = landingPackageCovers[index % landingPackageCovers.length];
                const volumeTitle = pkg.title.match(/^volume\s*(\d+)$/i);
                const displayTitle = volumeTitle
                  ? `Volume ${volumeTitle[1].padStart(2, "0")}`
                  : pkg.title;
                const discountPercentage = getDiscountPercentage(pkg.price, pkg.originalPrice);
                const shortDesc = pkg.description?.trim();

                return (
                  <Card
                    key={pkg.id}
                    className="group flex h-full flex-col gap-0 overflow-hidden rounded-[1.7rem] border border-sky-100 bg-white py-0 shadow-[0_14px_36px_-22px_rgba(18,112,160,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-[#269DD8]/50 hover:shadow-[0_20px_44px_-20px_rgba(38,157,216,0.25)]"
                  >
                    <div className="relative aspect-[2.08/1] overflow-hidden bg-[#269DD8]/10">
                      <Image
                        src={cover.image}
                        alt={cover.alt}
                        fill
                        sizes="(max-width: 768px) 92vw, (max-width: 1023px) 45vw, 30vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                      />
                    </div>

                    <CardHeader className="gap-0 px-6 pb-0 pt-5 sm:px-8 sm:pt-6">
                      <CardTitle className="line-clamp-2 break-words text-[clamp(1.25rem,1.55vw,1.5rem)] font-bold leading-snug tracking-tight text-slate-800" title={pkg.title}>
                        {displayTitle}
                      </CardTitle>
                      <span className="mt-3 inline-flex w-fit items-center rounded-full bg-[#269DD8]/10 px-3 py-1.5 text-sm font-semibold leading-none text-[#1270A0]">
                        TWK <span className="mx-2 text-[#269DD8]/60">·</span> TIU <span className="mx-2 text-[#269DD8]/60">·</span> TKP
                      </span>
                      {shortDesc && (
                        <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-slate-600">
                          {shortDesc}
                        </p>
                      )}
                    </CardHeader>

                    <CardContent className="mt-5 px-6 pb-0 sm:px-8">
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-[clamp(0.875rem,1vw,1rem)] font-medium text-slate-800">
                        <div className="flex items-center gap-3 whitespace-nowrap">
                          <Layers className="h-5 w-5 shrink-0 text-[#269DD8]" aria-hidden />
                          <span><strong className="font-bold">{pkg.questionCount}</strong> soal</span>
                        </div>
                        <span aria-hidden="true" className="h-8 w-px bg-sky-100" />
                        <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                          <Clock3 className="h-5 w-5 shrink-0 text-[#269DD8]" aria-hidden />
                          <span>{Math.round(TIMER_CONFIG.durationSeconds / 60)} menit</span>
                        </div>
                      </div>
                      <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-2">
                        <p className="text-[clamp(1.5rem,1.8vw,1.75rem)] font-bold leading-none tracking-tight text-slate-800">
                          {pkg.price === 0 ? "Gratis" : currency.format(pkg.price)}
                        </p>
                        {discountPercentage !== null && pkg.originalPrice !== null && (
                          <>
                            <s className="text-sm font-medium text-slate-500">{currency.format(pkg.originalPrice)}</s>
                            <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-700">
                              Hemat {discountPercentage}%
                            </span>
                          </>
                        )}
                      </div>
                      {pkg.price > 0 && SERVICE_FEE > 0 && (
                        <p className="mt-2 text-xs leading-5 text-slate-500">
                          Biaya layanan {currency.format(SERVICE_FEE)} ditambahkan saat checkout.
                        </p>
                      )}
                    </CardContent>

                    <CardFooter className="mt-auto px-6 pb-6 pt-7 sm:px-7 sm:pb-7">
                      <Button asChild className="h-12 w-full rounded-xl bg-[#269DD8] text-[clamp(1rem,1.05vw,1.125rem)] font-semibold text-white shadow-[0_10px_24px_-14px_rgba(18,112,160,0.65)] transition-all hover:bg-[#1A8CC8] active:bg-[#1270A0]">
                        <Link href={`/checkout/${pkg.id}`}>
                          {pkg.price === 0 ? "Mulai paket" : "Lihat paket"}
                          <ArrowRight className="ml-3 h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-sky-100 bg-white px-4 pb-14 pt-16 md:px-6 md:pb-16 md:pt-20 xl:px-10" aria-labelledby="signup-heading">
        <div className="relative isolate mx-auto flex min-h-[17rem] max-w-[1800px] items-center overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#1270A0_0%,#1A8CC8_35%,#269DD8_65%,#1E8EC4_100%)] px-7 py-10 text-white shadow-[0_28px_70px_-36px_rgba(18,112,160,0.55)] sm:rounded-[2.5rem] sm:px-10 md:min-h-[19rem] md:px-14 lg:px-[5.2%]">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.06)_0%,transparent_50%,rgba(0,0,0,0.12)_100%)]" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.14)_1.2px,transparent_1.2px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_65%_80%_at_80%_45%,#000_20%,transparent_80%)]"
          />
          <div className="relative flex w-full flex-col gap-8 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
            <div className="max-w-3xl">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-sky-100 sm:text-xs">Satu langkah kecil hari ini</p>
              <h2 id="signup-heading" className="mt-3 text-[1.35rem] font-bold leading-snug tracking-tight sm:text-[1.6rem] lg:text-[1.85rem]">Mulai latihanmu dengan lebih terarah.</h2>
              <p className="mt-3 text-sm leading-6 text-white/90 sm:text-base">Simpan sesi dan pantau progresmu dalam satu akun.</p>
            </div>
            <Button asChild size="lg" className="h-12 w-full shrink-0 rounded-xl bg-white px-6 text-sm font-bold text-[#1270A0] shadow-lg shadow-black/10 hover:bg-sky-50 hover:text-[#0E5A82] active:bg-sky-100 focus-visible:ring-white sm:h-[3.25rem] sm:w-auto sm:min-w-[14rem] sm:text-base">
              <Link href="/register">Buat akun gratis <ArrowRight className="ml-3 h-5 w-5" aria-hidden /></Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-sky-100 bg-white">
        <div className="mx-auto grid max-w-[1880px] gap-8 px-5 py-10 sm:px-8 md:grid-cols-2 md:gap-10 md:px-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12 lg:py-12">
          <div className="max-w-md">
            <Link href="/" className="inline-flex items-center" aria-label="ASNPedia, beranda">
              <BrandLogo className="gap-2.5" markClassName="size-8" textClassName="text-xl" />
            </Link>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Layanan latihan mandiri simulasi CAT SKD CPNS berbasis waktu untuk TWK, TIU, dan TKP. Tidak berafiliasi dengan BKN dan tidak menjamin hasil seleksi resmi.
            </p>
          </div>

          <div>
            <p className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#269DD8]">
              <span aria-hidden="true" className="h-[2px] w-4 rounded-full bg-[#269DD8]" />
              Kontak
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              {legal.supportPhone && (
                <li>
                  <a href={`tel:${legal.supportPhone}`} className="inline-flex items-center gap-2.5 transition-colors hover:text-[#269DD8]">
                    <Phone className="h-4 w-4 shrink-0 text-[#269DD8]/70" aria-hidden="true" />
                    <span>{legal.supportPhone}</span>
                  </a>
                </li>
              )}
              {legal.supportEmail && (
                <li>
                  <a href={`mailto:${legal.supportEmail}`} className="inline-flex items-center gap-2.5 transition-colors hover:text-[#269DD8]">
                    <Mail className="h-4 w-4 shrink-0 text-[#269DD8]/70" aria-hidden="true" />
                    <span>{legal.supportEmail}</span>
                  </a>
                </li>
              )}
            </ul>
          </div>

          <nav aria-label="Tautan kebijakan dan akun">
            <p className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#269DD8]">
              <span aria-hidden="true" className="h-[2px] w-4 rounded-full bg-[#269DD8]" />
              Tautan
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm font-medium text-slate-600 sm:w-fit sm:gap-x-10">
              <li>
                <Link className="inline-flex items-center gap-2 whitespace-nowrap transition-colors hover:text-[#269DD8]" href="/syarat-ketentuan">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#269DD8]" />
                  Syarat dan ketentuan
                </Link>
              </li>
              <li>
                <Link className="inline-flex items-center gap-2 transition-colors hover:text-[#269DD8]" href="/kebijakan-privasi">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#269DD8]" />
                  Privasi
                </Link>
              </li>
              <li>
                <Link className="inline-flex items-center gap-2 transition-colors hover:text-[#269DD8]" href="/bantuan">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#269DD8]" />
                  Bantuan
                </Link>
              </li>
              <li>
                <Link className="inline-flex items-center gap-2 transition-colors hover:text-[#269DD8]" href="/login">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#269DD8]" />
                  Masuk
                </Link>
              </li>
              <li>
                <Link className="inline-flex items-center gap-2 transition-colors hover:text-[#269DD8]" href="/register">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#269DD8]" />
                  Buat akun
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="bg-[#269DD8] px-5 py-3.5 text-center text-sm text-white/85">
          {new Date().getFullYear()} © <strong className="font-semibold text-white">ASNPedia</strong>
        </div>
      </footer>
      </main>
    </>
  );
}
