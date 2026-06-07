"use client";

import Link from "next/link";
import { type Claim } from "@/types";
import { VerdictBadge } from "@/components/verdict-badge";
import { formatDateShort } from "@/lib/utils";
import { strings } from "@/lib/strings";
import { useLang } from "@/contexts/lang-context";

interface ClaimCardProps {
  claim: Claim;
  noteCount?: number;
}

export function ClaimCard({ claim, noteCount = 0 }: ClaimCardProps) {
  const lang = useLang();
  const t = (s: { ml: string; en: string }) => s[lang];

  return (
    <Link
      href={`/claims/${claim.id}`}
      className="group flex flex-col gap-2 rounded-md border border-minimal-border bg-minimal-card p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <VerdictBadge status={claim.status} size="sm" />
        {claim.date_of_claim && (
          <span className="shrink-0 text-xs font-medium text-minimal-muted">
            {formatDateShort(claim.date_of_claim)}
          </span>
        )}
      </div>
      <p className="line-clamp-3 font-noto-serif text-sm font-medium leading-relaxed text-minimal-text group-hover:text-minimal-primary">
        {claim.claim_text}
      </p>
      <div className="flex items-center justify-between text-xs font-medium text-minimal-muted">
        {claim.outlet && (
          <span className="font-bold text-minimal-text">{claim.outlet.name}</span>
        )}
        {noteCount > 0 && (
          <span>
            {noteCount} {noteCount === 1 ? t(strings.common.noteSingular) : t(strings.common.notePlural)}
          </span>
        )}
      </div>
    </Link>
  );
}
