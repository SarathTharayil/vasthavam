"use client";

import Link from "next/link";
import Image from "next/image";
import { type Headline } from "@/types";
import { formatDateShort } from "@/lib/utils";
import { strings } from "@/lib/strings";
import { useLang } from "@/contexts/lang-context";

const urlStatusConfig = {
  live: { labelKey: "live" as const, className: "bg-green-100 text-brand-green" },
  deleted: { labelKey: "deleted" as const, className: "bg-red-100 text-brand-red" },
  edited: { labelKey: "edited" as const, className: "bg-yellow-100 text-gold" },
  unknown: { labelKey: "unknown" as const, className: "bg-gray-100 text-slate" },
};

interface HeadlineCardProps {
  headline: Headline;
  variant?: "compact" | "large" | "archive";
}

const urlStatusColors = {
  live: "#1A6B3C",
  deleted: "#B82B2B",
  edited: "#C4862A",
  unknown: "#6B7280",
};

export function HeadlineCard({ headline, variant = "compact" }: HeadlineCardProps) {
  const lang = useLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const statusConfig = urlStatusConfig[headline.url_status];
  const isLarge = variant === "large";
  const isArchive = variant === "archive";

  if (isArchive) {
    const statusColor = urlStatusColors[headline.url_status];
    return (
      <Link
        href={`/headlines/${headline.id}`}
        className="group flex flex-col overflow-hidden rounded-[10px] border border-[#D1D9E6] bg-white shadow-[0_1px_2px_rgba(27,42,74,0.04)] transition-all hover:border-[#8794AD] hover:shadow-[0_8px_28px_rgba(27,42,74,0.10)] hover:-translate-y-0.5"
      >
        <div className="relative w-full border-b border-[#E4E9F0]" style={{ aspectRatio: "16/10" }}>
          <Image
            src={headline.image_url}
            alt={headline.headline_text}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        </div>
        <div className="flex flex-col gap-[9px] p-[15px_16px_17px] flex-1">
          <p className="font-manjari text-[15.5px] font-semibold leading-[1.3] text-navy line-clamp-3">
            {headline.headline_text}
          </p>
          <div className="flex items-center gap-[7px] font-manjari text-[11.5px] text-[#8794AD] mt-auto flex-wrap">
            <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: statusColor }}>
              <span className="w-[7px] h-[7px] rounded-[2px]" style={{ background: statusColor }} />
              {t(strings.urlStatus[statusConfig.labelKey])}
            </span>
            {headline.outlet && (
              <>
                <span className="w-[3px] h-[3px] rounded-full bg-[#8794AD]" />
                <span>{headline.outlet.name}</span>
              </>
            )}
            {headline.approximate_date && (
              <>
                <span className="w-[3px] h-[3px] rounded-full bg-[#8794AD]" />
                <span>{formatDateShort(headline.approximate_date)}</span>
              </>
            )}
          </div>
        </div>
      </Link>
    );
  }

  if (isLarge) {
    return (
      <Link
        href={`/headlines/${headline.id}`}
        className="group flex flex-col sm:flex-row gap-3 sm:gap-5 overflow-hidden rounded-md border border-minimal-border bg-white p-3 sm:p-4 shadow-sm transition-all hover:shadow-md hover:border-minimal-primary/50"
      >
        <div className="relative aspect-video w-full sm:h-36 sm:w-56 shrink-0 overflow-hidden rounded-md border border-minimal-border bg-minimal-bg">
          <Image
            src={headline.image_url}
            alt={headline.headline_text}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, 250px"
          />
        </div>
        
        <div className="flex flex-col flex-1 py-1">
          {headline.outlet && (
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-minimal-primary">
              {headline.outlet.name}
            </p>
          )}
          <p className="mb-3 line-clamp-3 font-manjari text-xl font-bold leading-tight text-minimal-text group-hover:text-minimal-primary">
            {headline.headline_text}
          </p>
          <div className="mt-auto flex items-center gap-3">
            <span
              className={`rounded-md px-2 py-1 font-manjari text-[10px] font-bold uppercase tracking-wider ${statusConfig.className}`}
              lang="ml"
            >
              {t(strings.urlStatus[statusConfig.labelKey])}
            </span>
            {headline.approximate_date && (
              <span className="font-manjari text-xs font-bold text-minimal-muted">
                {formatDateShort(headline.approximate_date)}
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/headlines/${headline.id}`}
      className="group flex gap-3 rounded-md border border-minimal-border bg-minimal-card p-3 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded border border-minimal-border bg-minimal-bg">
        <Image
          src={headline.image_url}
          alt={headline.headline_text}
          fill
          className="object-cover"
          sizes="80px"
        />
      </div>
      <div className="min-w-0 flex-1">
        {headline.outlet && (
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-minimal-muted">
            {headline.outlet.name}
          </p>
        )}
        <p className="line-clamp-2 text-sm font-bold leading-snug text-minimal-text group-hover:text-minimal-primary">
          {headline.headline_text}
        </p>
        <div className="mt-2 flex items-center gap-2">
          {headline.approximate_date && (
            <span className="text-xs font-medium text-minimal-muted">
              {formatDateShort(headline.approximate_date)}
            </span>
          )}
          <span
            className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${statusConfig.className}`}
          >
            {t(strings.urlStatus[statusConfig.labelKey])}
          </span>
        </div>
      </div>
    </Link>
  );
}
