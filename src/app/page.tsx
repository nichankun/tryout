import Image from "next/image";
import Link from "next/link";
import { asc, count, eq } from "drizzle-orm";
import {
  ArrowRight,
  BookOpenCheck,
  ChartNoAxesColumnIncreasing,
  CheckCircle2,
  Clock3,
  Layers,
  Target,
} from "lucide-react";
import { db } from "@/db";
import { questions, tryoutPackages } from "@/db/database/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { SERVICE_FEE } from "@/lib/constants/billing";
import { TIMER_CONFIG } from "@/types/tryout";
import { BrandLogo } from "@/components/brand/brand-logo";
import { createPublicPageMetadata, SITE_URL } from "@/lib/seo";
import { getDiscountPercentage } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const homeTitle = "Tryout SKD CPNS Online";
const homeDescription =
  "Simulasi SKD CPNS untuk latihan TWK, TIU, dan TKP, lengkap dengan skor dan pembahasan soal.";

export const metadata = createPublicPageMetadata({
  title: homeTitle,
  description: homeDescription,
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
      description: homeDescription,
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
    description: "TWK, TIU, dan TKP dalam satu paket.",
    position: "19.2%",
    top: "25%",
    connector: "5.1vw",
    titleGap: "2.2vw",
    tone: "violet",
  },
  {
    number: "02",
    icon: Clock3,
    title: "Kerjakan simulasi",
    description: "Latihan berbatas waktu.",
    position: "49.3%",
    top: "38.7%",
    connector: "3.3vw",
    titleGap: "1.4vw",
    tone: "violet",
  },
  {
    number: "03",
    icon: ChartNoAxesColumnIncreasing,
    title: "Pelajari progres",
    description: "Lihat skor dan pembahasan.",
    position: "80.8%",
    top: "25%",
    connector: "5.1vw",
    titleGap: "2.2vw",
    tone: "mint",
  },
];

const landingPackageCovers = [
  {
    image: "/package-covers/landing-nalar-blue.png",
    alt: "Balok dan bentuk geometri transparan dalam nuansa biru",
  },
  {
    image: "/package-covers/landing-fokus-blue.png",
    alt: "Lingkaran fokus dan jalur cahaya keemasan",
  },
  {
    image: "/package-covers/landing-progres-blue.png",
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
      <section id="beranda" className="relative isolate min-h-[100svh] scroll-mt-16 overflow-hidden bg-[radial-gradient(ellipse_at_78%_38%,rgba(59,130,246,0.16),transparent_52%),radial-gradient(ellipse_at_14%_18%,rgba(125,211,252,0.14),transparent_46%),radial-gradient(ellipse_at_64%_85%,rgba(66,191,160,0.12),transparent_48%),linear-gradient(125deg,#fbfdff_0%,#f1f7fe_58%,#e9f3fc_100%)] sm:min-h-[760px] lg:min-h-[100svh]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(rgba(14,75,127,0.085)_1.2px,transparent_1.2px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_70%_at_76%_48%,#000_25%,transparent_80%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-[6%] top-[10%] -z-10 hidden h-[88%] w-[64%] opacity-35 mix-blend-multiply lg:block"
        >
          <Image
            src="/hero-ribbon-blue.png"
            alt=""
            fill
            sizes="64vw"
            className="hero-ribbon-art object-contain object-right"
          />
        </div>

        <header className="relative z-20 mx-auto flex h-16 w-full items-center justify-between px-5 pt-0 sm:h-[clamp(5.25rem,7.4vw,7.75rem)] sm:px-10 sm:pt-[clamp(2rem,2.6vw,2.75rem)] lg:px-[5.4vw]">
          <Link href="/" className="relative inline-flex items-center" aria-label="ASNPedia, beranda">
            <BrandLogo
              className="gap-2"
              markClassName="size-8 sm:size-9"
              textClassName="text-[clamp(1.35rem,1.8vw,1.65rem)] tracking-[-0.04em]"
            />
          </Link>
          <Link
            href="/login"
            className="inline-flex h-10 items-center rounded-full border border-purple-200/80 bg-white/85 px-5 text-sm font-bold text-purple-950 shadow-sm backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:h-11 sm:px-6"
          >
            Masuk
          </Link>
        </header>

        <div className="relative z-10 mx-auto flex min-h-[calc(100svh_-_4rem)] w-full items-center px-5 pb-10 pt-4 sm:min-h-[calc(760px_-_clamp(5.25rem,7.4vw,7.75rem))] sm:px-10 sm:pb-12 sm:pt-6 lg:min-h-[calc(100svh_-_7.4vw)] lg:px-[5.4vw] lg:pb-14 lg:pt-2">
          <div className="grid w-full items-center gap-6 sm:gap-8 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.08fr)] lg:gap-10 xl:gap-14">
            <div className="max-w-[560px] xl:max-w-[610px]">
              <p className="mb-[clamp(1rem,1.5vw,1.65rem)] flex items-center gap-[clamp(0.75rem,1.2vw,1.25rem)] text-[clamp(0.78rem,0.92vw,0.95rem)] font-bold uppercase tracking-[0.14em] text-purple-900">
                <span aria-hidden="true" className="h-[clamp(0.375rem,0.55vw,0.5625rem)] w-[clamp(2.5rem,3.8vw,4rem)] rounded-full bg-purple-400" />
                SIMULASI CAT · SKD CPNS
              </p>

              <h1 className="text-[clamp(2.1rem,3.1vw,3.5rem)] font-extrabold leading-[1.1] tracking-[-0.04em] text-purple-950">
                <span className="block">Siapkan Diri Tembus</span>
                <span className="mt-1.5 block pb-[0.08em] bg-gradient-to-r from-[#0E4B7F] via-[#1769AA] to-[#2B86CF] bg-clip-text text-transparent">
                  SKD CPNS Lebih Terarah.<span aria-hidden="true" className="hero-caret ml-[0.12em] inline-block h-[0.88em] w-[3px] translate-y-[0.08em] bg-[#1D84D1] align-baseline shadow-[0_0_13px_3px_rgba(29,132,209,0.55)] sm:w-1" />
                </span>
              </h1>

              <p className="mt-5 max-w-[33rem] text-base font-normal leading-7 text-purple-950/85 sm:text-[clamp(1rem,1.15vw,1.125rem)] sm:leading-relaxed">
                Latihan tryout CAT berbasis waktu untuk TWK, TIU, dan TKP dengan soal terkurasi, skor otomatis, dan pembahasan tiap soal agar persiapanmu menuju ASN makin matang.
              </p>

              <div className="mt-6 sm:mt-8">
                <Button asChild className="h-12 w-full max-w-[20rem] rounded-xl bg-primary px-7 text-base font-semibold text-primary-foreground shadow-[0_14px_30px_-12px_rgba(13,77,129,0.75)] transition-all hover:-translate-y-0.5 hover:bg-purple-700 sm:h-[clamp(3.15rem,3.5vw,3.6rem)] sm:w-auto sm:min-w-[13rem] sm:rounded-xl sm:text-[clamp(1rem,1.05vw,1.125rem)]">
                  <Link href="#paket">
                    Lihat paket
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
                  </Link>
                </Button>
              </div>

              <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-purple-950/75 sm:mt-6 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-primary" aria-hidden />
                  110 Soal TWK·TIU·TKP
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-3.5 w-3.5 text-primary" aria-hidden />
                  Timer 100 Menit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ChartNoAxesColumnIncreasing className="h-3.5 w-3.5 text-primary" aria-hidden />
                  Skor &amp; Pembahasan
                </span>
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-[580px] pb-16 pt-3 sm:max-w-[640px] sm:pb-8 sm:pt-4 lg:max-w-none">
              {/* Mobile/Tablet sweeping ribbon behind floating character (desktop uses full-section ribbon) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-4 bottom-[14%] top-[10%] -z-10 opacity-45 mix-blend-multiply lg:hidden"
              >
                <Image
                  src="/hero-ribbon-blue.png"
                  alt=""
                  fill
                  sizes="100vw"
                  className="hero-ribbon-art object-contain object-center"
                />
              </div>
              {/* Soft radiant stage behind floating character */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[12%] right-[8%] top-[10%] bottom-[12%] -z-10 rounded-full bg-[radial-gradient(circle_at_52%_48%,rgba(59,130,246,0.22),rgba(125,211,252,0.14)_45%,transparent_72%)] blur-2xl"
              />
              {/* Soft ambient elliptical ground shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[13%] left-[10%] right-[8%] h-6 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(14,75,127,0.2)_0%,transparent_70%)] blur-[2px] sm:bottom-[7%] sm:h-9"
              />

              {/* Frameless transparent 3D student & tablet illustration */}
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/hero-student-floating.png"
                  alt="Peserta CPNS berlatih simulasi CAT SKD menggunakan tablet dan buku catatan"
                  fill
                  preload
                  sizes="(max-width: 1023px) 94vw, 50vw"
                  className="object-contain object-center drop-shadow-[0_18px_28px_rgba(14,75,127,0.12)]"
                />
              </div>

              {/* Floating live CAT timer card in open top-left sky */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-20 rounded-xl border border-white/95 bg-white/92 px-3 py-2 shadow-[0_16px_36px_-14px_rgba(14,75,127,0.26)] ring-1 ring-purple-200/70 backdrop-blur-md sm:top-1 sm:rounded-2xl sm:px-4 sm:py-2.5 lg:left-2 lg:top-2"
              >
                <div className="flex items-center gap-2 sm:gap-2.5">
                  <span className="flex h-2 w-2 rounded-full bg-teal-500 shadow-[0_0_10px_2px_rgba(66,191,160,0.55)] sm:h-2.5 sm:w-2.5" />
                  <span className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-purple-900 sm:text-[0.68rem]">Mode CAT Aktif</span>
                </div>
                <div className="mt-0.5 flex items-baseline gap-2 sm:mt-1 sm:gap-2.5">
                  <span className="font-mono text-sm font-extrabold tabular-nums tracking-tight text-purple-950 sm:text-lg">98:42</span>
                  <span className="text-[0.65rem] font-medium text-muted-foreground sm:text-xs">TWK · TIU · TKP</span>
                </div>
              </div>

              {/* Floating score & discussion card cleanly anchored bottom-right */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 right-0 z-20 w-[216px] rounded-xl border border-white/95 bg-white/94 p-2.5 shadow-[0_20px_42px_-14px_rgba(14,75,127,0.28)] ring-1 ring-purple-200/75 backdrop-blur-md sm:bottom-0 sm:right-1 sm:w-[238px] sm:rounded-2xl sm:p-3.5 lg:right-3"
              >
                <div className="flex items-center justify-between gap-2 whitespace-nowrap">
                  <span className="text-[0.68rem] font-bold text-purple-950 sm:text-xs">Skor &amp; Pembahasan</span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-50 px-1.5 py-0.5 text-[0.6rem] font-bold text-teal-700 sm:px-2 sm:text-[0.68rem]">
                    <CheckCircle2 className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                    Otomatis
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5 text-[0.62rem] sm:mt-2.5 sm:gap-2 sm:text-[0.68rem]">
                  <div className="rounded-md bg-purple-50/90 px-1.5 py-1 sm:rounded-lg sm:px-2 sm:py-1.5">
                    <span className="block font-semibold text-purple-900/75">TWK</span>
                    <span className="mt-0.5 block h-1 w-4/5 rounded-full bg-primary sm:h-1.5" />
                  </div>
                  <div className="rounded-md bg-purple-50/90 px-1.5 py-1 sm:rounded-lg sm:px-2 sm:py-1.5">
                    <span className="block font-semibold text-purple-900/75">TIU</span>
                    <span className="mt-0.5 block h-1 w-full rounded-full bg-[#2B86CF] sm:h-1.5" />
                  </div>
                  <div className="rounded-md bg-teal-50/90 px-1.5 py-1 sm:rounded-lg sm:px-2 sm:py-1.5">
                    <span className="block font-semibold text-teal-800/80">TKP</span>
                    <span className="mt-0.5 block h-1 w-11/12 rounded-full bg-teal-500 sm:h-1.5" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="cara-kerja"
        className="relative isolate min-h-0 overflow-hidden bg-[radial-gradient(ellipse_at_76%_43%,rgba(107,174,222,0.12),transparent_48%),linear-gradient(115deg,#fbfdff_0%,#f3f8fd_64%,#edf5fc_100%)] pb-12 pt-14 sm:min-h-screen sm:pb-24 sm:pt-[clamp(4.5rem,16vw,15rem)] lg:min-h-[100svh] lg:pb-0"
      >
        <div className="relative z-10 px-[5.4vw]">
          <p className="flex items-center gap-[clamp(0.75rem,1.2vw,1.25rem)] text-[clamp(0.8rem,0.95vw,1rem)] font-bold uppercase tracking-[0.14em] text-purple-900">
            <span aria-hidden="true" className="h-[clamp(0.375rem,0.55vw,0.5625rem)] w-[clamp(2.75rem,4.2vw,4.375rem)] rounded-full bg-purple-400" />
            Alur latihan
          </p>
          <h2 className="mt-[clamp(1rem,1.7vw,1.5rem)] text-[clamp(1.75rem,2.5vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.035em] text-purple-950">
            Dari latihan, jadi <span className="bg-gradient-to-r from-[#0E4B7F] via-[#1769AA] to-[#3D8DCE] bg-clip-text text-transparent">progres.</span>
          </h2>
        </div>

        <div className="learning-flow-motion relative -mt-[2.6vw] hidden h-[38vw] min-h-[390px] w-full overflow-hidden lg:block">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[27.6vw]" aria-hidden="true">
            <Image
              src="/learning-wave-blue.png"
              alt=""
              fill
              sizes="100vw"
              className="object-fill"
            />
          </div>
          <span
            aria-hidden="true"
            className="absolute left-[67%] top-[26%] z-[1] h-[clamp(0.65rem,1.1vw,1rem)] w-[clamp(0.65rem,1.1vw,1rem)] -translate-x-1/2 rounded-full border-2 border-white bg-amber-300 shadow-[0_0_18px_6px_rgba(242,193,94,0.45)]"
          />

          {learningSteps.map(({ number, icon: Icon, title, description, position, top, connector, titleGap, tone }) => (
            <article
              key={number}
              className="absolute z-10 flex w-[clamp(220px,22vw,360px)] -translate-x-1/2 flex-col items-center text-center"
              style={{ left: position, top }}
            >
              <span
                className={`flex h-[5.1vw] w-[5.1vw] items-center justify-center rounded-full border-[5px] bg-white/95 shadow-[0_8px_24px_rgba(21,95,160,0.15)] ring-[5px] ring-purple-200/65 ${
                  tone === "mint"
                    ? "border-white text-teal-600 shadow-[0_8px_24px_rgba(66,191,160,0.2)] ring-teal-200/70"
                    : "border-white text-purple-700"
                }`}
              >
                <span className="text-[clamp(1.1rem,1.35vw,1.375rem)] font-bold tracking-[-0.025em]">{number}</span>
              </span>
              <span aria-hidden="true" className="w-px bg-primary/55" style={{ height: connector }} />
              <Icon
                className={`h-[2.8vw] w-[2.8vw] stroke-[2.2] ${tone === "mint" ? "text-teal-600" : "text-primary"}`}
                aria-hidden
              />
              <h3 className="text-[clamp(1.125rem,1.4vw,1.375rem)] font-bold leading-snug tracking-tight text-purple-950" style={{ marginTop: titleGap }}>
                {title}
              </h3>
              <p className="mt-2 max-w-[22em] text-[clamp(0.95rem,1.05vw,1.125rem)] leading-relaxed text-purple-950/90">
                {description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-8 space-y-5 px-5 sm:mt-12 sm:space-y-8 sm:px-[5.4vw] lg:hidden">
          {learningSteps.map(({ number, icon: Icon, title, description }, index) => (
            <article key={number} className="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-5">
              <div className="flex flex-col items-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-white text-base font-bold text-primary shadow-md shadow-purple-950/10 ring-4 ring-purple-200/60">
                  {number}
                </span>
                {index < learningSteps.length - 1 && <span aria-hidden="true" className="my-2 h-10 w-px bg-primary/40" />}
              </div>
              <div className="pb-3 pt-1">
                <div className="flex items-center gap-3 text-primary">
                  <Icon className="h-5 w-5" aria-hidden />
                  <h3 className="text-lg font-bold tracking-tight text-purple-950">{title}</h3>
                </div>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        id="paket"
        className="scroll-mt-20 overflow-hidden bg-[radial-gradient(ellipse_at_76%_36%,rgba(107,174,222,0.12),transparent_48%),linear-gradient(115deg,#fbfdff_0%,#f3f8fd_64%,#edf5fc_100%)] py-[clamp(4rem,9vw,9rem)]"
      >
        <div className="px-5 sm:px-8 lg:pl-[4.5vw] lg:pr-[3.4vw]">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="flex items-center gap-[clamp(0.75rem,1.2vw,1.25rem)] text-[clamp(0.8rem,0.95vw,1rem)] font-bold uppercase tracking-[0.14em] text-purple-900">
                <span aria-hidden="true" className="h-[clamp(0.375rem,0.55vw,0.5625rem)] w-[clamp(2.75rem,4.2vw,4.375rem)] rounded-full bg-purple-400" />
                Mulai dari sini
              </p>
              <h2 className="mt-[clamp(1rem,1.5vw,1.5rem)] text-[clamp(1.75rem,2.5vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.035em] text-purple-950">
                Pilih paket <span className="bg-gradient-to-r from-[#0E4B7F] via-[#1769AA] to-[#3D8DCE] bg-clip-text text-transparent">latihanmu</span>
              </h2>
              <p className="mt-3 text-[clamp(1rem,1.1vw,1.125rem)] leading-relaxed text-muted-foreground">
                Satu paket lengkap untuk latihan SKD.
              </p>
            </div>
            <div className="inline-flex w-fit items-center gap-2.5 rounded-full bg-purple-100/85 px-4 py-2 text-sm font-semibold text-purple-900 sm:px-4 sm:py-2.5 sm:text-base md:mb-1">
              <BookOpenCheck className="h-5 w-5 shrink-0 text-primary" aria-hidden />
              {availablePackages.length} paket tersedia
            </div>
          </div>

          {availablePackages.length === 0 ? (
              <Card className="mt-8 rounded-2xl border-dashed border-purple-200 bg-white/70 sm:mt-12">
              <CardContent className="py-14 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-primary">
                  <BookOpenCheck className="h-6 w-6" aria-hidden />
                </div>
                <h3 className="mt-4 font-bold text-purple-950">Paket latihan sedang disiapkan</h3>
                <p className="mt-1 text-sm text-muted-foreground">Paket akan muncul di sini setelah tersedia.</p>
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
                    className="group flex h-full flex-col gap-0 overflow-hidden rounded-[1.7rem] border border-purple-200/80 bg-white py-0 shadow-[0_14px_36px_-22px_rgba(16,62,103,0.22)] transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:shadow-[0_20px_44px_-20px_rgba(16,62,103,0.24)]"
                  >
                    <div className="relative aspect-[2.08/1] overflow-hidden bg-purple-100">
                      <Image
                        src={cover.image}
                        alt={cover.alt}
                        fill
                        sizes="(max-width: 768px) 92vw, (max-width: 1023px) 45vw, 30vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                      />
                    </div>

                    <CardHeader className="gap-0 px-6 pb-0 pt-5 sm:px-8 sm:pt-6">
                      <CardTitle className="line-clamp-2 break-words text-[clamp(1.25rem,1.55vw,1.5rem)] font-bold leading-snug tracking-tight text-purple-950" title={pkg.title}>
                        {displayTitle}
                      </CardTitle>
                      <span className="mt-3 inline-flex w-fit items-center rounded-full bg-purple-100 px-3 py-1.5 text-sm font-semibold leading-none text-primary">
                        TWK <span className="mx-2 text-purple-300">·</span> TIU <span className="mx-2 text-purple-300">·</span> TKP
                      </span>
                      {shortDesc && (
                        <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-muted-foreground">
                          {shortDesc}
                        </p>
                      )}
                    </CardHeader>

                    <CardContent className="mt-5 px-6 pb-0 sm:px-8">
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-[clamp(0.875rem,1vw,1rem)] font-medium text-purple-950">
                        <div className="flex items-center gap-3 whitespace-nowrap">
                          <Layers className="h-5 w-5 shrink-0 text-primary" aria-hidden />
                          <span><strong className="font-bold">{pkg.questionCount}</strong> soal</span>
                        </div>
                        <span aria-hidden="true" className="h-8 w-px bg-purple-200" />
                        <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                          <Clock3 className="h-5 w-5 shrink-0 text-primary" aria-hidden />
                          <span>{Math.round(TIMER_CONFIG.durationSeconds / 60)} menit</span>
                        </div>
                      </div>
                      <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-2">
                        <p className="text-[clamp(1.5rem,1.8vw,1.75rem)] font-bold leading-none tracking-tight text-purple-950">
                          {pkg.price === 0 ? "Gratis" : currency.format(pkg.price)}
                        </p>
                        {discountPercentage !== null && pkg.originalPrice !== null && (
                          <>
                            <s className="text-sm font-medium text-muted-foreground">{currency.format(pkg.originalPrice)}</s>
                            <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-700">
                              Hemat {discountPercentage}%
                            </span>
                          </>
                        )}
                      </div>
                      {pkg.price > 0 && SERVICE_FEE > 0 && (
                        <p className="mt-2 text-xs leading-5 text-muted-foreground">
                          Biaya layanan {currency.format(SERVICE_FEE)} ditambahkan saat checkout.
                        </p>
                      )}
                    </CardContent>

                    <CardFooter className="mt-auto px-6 pb-6 pt-7 sm:px-7 sm:pb-7">
                      <Button asChild className="h-12 w-full rounded-xl bg-primary text-[clamp(1rem,1.05vw,1.125rem)] font-semibold text-primary-foreground shadow-[0_10px_24px_-14px_rgba(13,77,129,0.72)] transition-all hover:bg-purple-700 group-hover:shadow-primary/25">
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

      <section className="px-4 pb-14 pt-16 md:px-6 md:pb-16 md:pt-20 xl:px-10" aria-labelledby="signup-heading">
        <div className="relative isolate mx-auto flex min-h-[17rem] max-w-[1800px] items-center overflow-hidden rounded-[2rem] bg-[linear-gradient(112deg,#0A3357_0%,#0F5D9A_48%,#287EBB_100%)] px-7 py-10 text-white shadow-[0_28px_70px_-36px_rgba(12,68,112,0.65)] sm:rounded-[2.5rem] sm:px-10 md:min-h-[19rem] md:px-14 lg:px-[5.2%]">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_20%,rgba(97,167,223,0.4),transparent_42%),radial-gradient(ellipse_at_42%_115%,rgba(65,145,205,0.22),transparent_42%)]" />
          <Image
            src="/learning-wave-blue.png"
            alt=""
            fill
            sizes="100vw"
            className="pointer-events-none -z-10 object-cover object-center opacity-35 mix-blend-screen sm:opacity-45"
            aria-hidden="true"
          />
          <span className="pointer-events-none absolute right-[26%] top-[43%] -z-10 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-emerald-300 shadow-[0_0_14px_7px_rgba(52,211,153,0.6)] sm:right-[27%] sm:h-4 sm:w-4" aria-hidden="true" />
          <div className="relative flex w-full flex-col gap-8 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
            <div className="max-w-3xl">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-purple-100 sm:text-xs">Satu langkah kecil hari ini</p>
              <h2 id="signup-heading" className="mt-3 text-[1.35rem] font-bold leading-snug tracking-tight sm:text-[1.6rem] lg:text-[1.85rem]">Mulai latihanmu dengan lebih terarah.</h2>
              <p className="mt-3 text-sm leading-6 text-purple-100/90 sm:text-base">Simpan sesi dan pantau progresmu dalam satu akun.</p>
            </div>
            <Button asChild size="lg" className="h-12 w-full shrink-0 rounded-xl bg-white px-6 text-sm font-semibold text-purple-950 shadow-lg shadow-black/10 hover:bg-purple-50 sm:h-[3.25rem] sm:w-auto sm:min-w-[14rem] sm:text-base">
              <Link href="/register">Buat akun gratis <ArrowRight className="ml-3 h-5 w-5" aria-hidden /></Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-purple-100/80 bg-white">
        <div className="mx-auto flex max-w-[1880px] flex-col gap-6 px-5 py-8 sm:px-8 md:px-10 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:py-9">
          <div className="max-w-2xl">
            <Link href="/" className="inline-flex items-center" aria-label="ASNPedia, beranda">
              <BrandLogo className="gap-2" markClassName="size-7" textClassName="text-lg" />
            </Link>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">Layanan latihan mandiri. Tidak berafiliasi dengan BKN dan tidak menjamin hasil seleksi resmi.</p>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-purple-950" aria-label="Kebijakan dan bantuan">
            <Link className="transition-colors hover:text-primary" href="/syarat-ketentuan">Syarat dan ketentuan</Link>
            <Link className="transition-colors hover:text-primary" href="/kebijakan-privasi">Privasi</Link>
            <Link className="transition-colors hover:text-primary" href="/bantuan">Bantuan</Link>
          </nav>
          <p className="shrink-0 text-sm text-slate-400">© {new Date().getFullYear()} ASNPedia</p>
        </div>
      </footer>
      </main>
    </>
  );
}
