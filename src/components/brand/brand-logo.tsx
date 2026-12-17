import { useId } from "react";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
  tone?: "default" | "inverse";
}

interface BrandLogoProps {
  className?: string;
  markClassName?: string;
  textClassName?: string;
  tone?: "default" | "inverse";
}

export function BrandMark({ className, tone = "default" }: BrandMarkProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `asnpedia-grad-${uid}`;
  const isInverse = tone === "inverse";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("size-10 shrink-0", className)}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="48" x2="48" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1270A0" />
          <stop offset="52%" stopColor="#1A8CC8" />
          <stop offset="100%" stopColor="#269DD8" />
        </linearGradient>
      </defs>
      <rect
        width="48"
        height="48"
        rx="14"
        fill={isInverse ? "#FFFFFF" : `url(#${gradId})`}
      />
      <path
        d="M24 9.5 35.5 13.8c.6.2 1 .8 1 1.4v8c0 7.4-5.7 12.8-12.5 15.3C17.2 36 11.5 30.6 11.5 23.2v-8c0-.6.4-1.2 1-1.4L24 9.5Z"
        fill={isInverse ? `url(#${gradId})` : "#FFFFFF"}
      />
      <path
        d="m18.2 24.3 3.9 3.9 8.1-8.5"
        stroke={isInverse ? "#FFFFFF" : "#1A8CC8"}
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandLogo({
  className,
  markClassName,
  textClassName,
  tone = "default",
}: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark className={markClassName} tone={tone} />
      <span
        className={cn(
          "font-extrabold leading-none tracking-tight",
          tone === "inverse" ? "text-white" : "text-slate-800",
          textClassName,
        )}
      >
        ASN
        <span className={tone === "inverse" ? "text-sky-100" : "text-[#269DD8]"}>
          Pedia
        </span>
      </span>
    </span>
  );
}
