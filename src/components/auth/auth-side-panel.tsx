import Link from "next/link";
import { Check } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";

interface AuthSidePanelProps {
  title: string;
  description: string;
  benefits: readonly string[];
}

export function AuthSidePanel({ title, description, benefits }: AuthSidePanelProps) {
  return (
    <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[linear-gradient(135deg,#1270A0_0%,#1A8CC8_35%,#269DD8_65%,#1E8EC4_100%)] p-10 text-white lg:flex xl:p-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08)_0%,transparent_45%,rgba(0,0,0,0.14)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.16)_1.25px,transparent_1.25px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_78%_74%_at_70%_45%,#000_25%,transparent_86%)]"
      />

      <Link href="/" className="relative z-10 inline-flex w-fit items-center gap-2.5" aria-label="ASNPedia, beranda">
        <BrandLogo
          tone="inverse"
          markClassName="size-9 rounded-[10px] shadow-xs"
          textClassName="text-xl tracking-[-0.025em]"
        />
      </Link>

      <div className="relative z-10 my-12 max-w-lg">
        <span className="inline-flex items-center rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-xs">
          Persiapan SKD CPNS
        </span>
        <h2 className="mt-6 text-[clamp(1.85rem,2.3vw,2.6rem)] font-bold leading-[1.18] tracking-[-0.025em] text-white">
          {title}
        </h2>
        <p className="mt-4 max-w-md text-base leading-7 text-white/85">
          {description}
        </p>

        <ul className="mt-8 space-y-3.5">
          {benefits.map((benefit) => (
            <li key={benefit} className="flex items-center gap-3 text-sm font-medium text-white/95">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/18 text-white ring-1 ring-white/25">
                <Check className="h-3.5 w-3.5" strokeWidth={2.75} aria-hidden />
              </span>
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/18 pt-5 text-xs text-white/80">
        <span>Latihan mandiri · Tidak berafiliasi dengan BKN</span>
        <span className="font-semibold tracking-wide text-white/90">TWK · TIU · TKP</span>
      </div>
    </aside>
  );
}
