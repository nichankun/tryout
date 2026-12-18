import Image from "next/image";
import { cn } from "@/lib/utils";

interface PackageCoverBannerProps {
  src: string;
  alt: string;
  title: string;
  titleAs?: "h2" | "h3";
  sizes: string;
  className?: string;
  imageClassName?: string;
}

/** Editorial dark-gradient package cover banner with embedded package title. */
export function PackageCoverBanner({
  src,
  alt,
  title,
  titleAs = "h2",
  sizes,
  className,
  imageClassName,
}: PackageCoverBannerProps) {
  const TitleTag = titleAs;

  return (
    <div
      className={cn(
        "relative aspect-[2.15/1] overflow-hidden bg-[#269DD8]/10",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        loading="eager"
        sizes={sizes}
        className={cn(
          "object-cover transition-transform duration-500 group-hover:scale-[1.03]",
          imageClassName,
        )}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041830]/92 via-[#041830]/58 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#041830]/35 via-transparent to-transparent"
      />

      <div className="relative z-10 flex h-full max-w-[58%] flex-col justify-between p-4 sm:p-5">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-200/85">
          Simulasi CAT
        </span>

        <div>
          <TitleTag className="line-clamp-2 text-xl font-bold leading-tight tracking-tight text-white sm:text-[1.375rem]">
            {title}
          </TitleTag>
          <p className="mt-1 text-[11px] font-medium text-sky-100/75">
            Paket Latihan SKD
          </p>
        </div>

        <span className="inline-flex w-fit items-center border-l-2 border-[#38BDF8]/80 pl-2 text-[10px] font-semibold tracking-[0.08em] text-sky-100/90">
          TWK · TIU · TKP
        </span>
      </div>
    </div>
  );
}
