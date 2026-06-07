"use client";

import Link from "next/link";
import { type Claim, type UrlStatus } from "@/types";
import { VerdictBadge } from "@/components/verdict-badge";
import { formatDateShort } from "@/lib/utils";
import { strings } from "@/lib/strings";
import { useLang } from "@/contexts/lang-context";

interface LinkedHeadline {
  id: string;
  headline_text: string;
  image_url: string | null;
  url_status: UrlStatus;
}

interface ClaimCardProps {
  claim: Claim;
  noteCount?: number;
  linkedHeadline?: LinkedHeadline | null;
}

function Dot() {
  return (
    <span
      className="flex-shrink-0 rounded-full"
      style={{ width: 3, height: 3, background: "#8794AD", display: "inline-block" }}
    />
  );
}

const urlStatusStyle: Record<UrlStatus, { color: string; bg: string }> = {
  live:    { color: "#1A6B3C", bg: "#E7F1EC" },
  deleted: { color: "#B82B2B", bg: "#F7E7E7" },
  edited:  { color: "#C4862A", bg: "#F7EFE0" },
  unknown: { color: "#6B7280", bg: "#EDEFF3" },
};

export function ClaimCard({ claim, noteCount = 0, linkedHeadline }: ClaimCardProps) {
  const lang = useLang();
  const t = (s: { ml: string; en: string }) => s[lang];

  const claimText =
    lang === "ml" && claim.claim_text_malayalam
      ? claim.claim_text_malayalam
      : claim.claim_text;

  const displayDate = claim.date_of_claim
    ? formatDateShort(claim.date_of_claim)
    : formatDateShort(claim.created_at);

  const urlStatus = linkedHeadline?.url_status ?? null;
  const urlStyle = urlStatus ? urlStatusStyle[urlStatus] : null;

  return (
    <Link
      href={`/claims/${claim.id}`}
      className="group flex flex-col rounded-[10px] border border-[#D1D9E6] bg-white p-5 transition-all hover:border-[#8794AD] hover:shadow-[0_8px_28px_rgba(27,42,74,0.10)] hover:-translate-y-0.5"
      style={{ gap: 13, boxShadow: "0 1px 2px rgba(27,42,74,0.04)" }}
    >
      {/* Row 1: verdict badge and ID */}
      <div className="flex items-start justify-between">
        <VerdictBadge status={claim.status} size="sm" />
        <span className="font-manjari text-[13px] font-semibold text-[#8794AD]">
          #{claim.id ? String(parseInt(claim.id.replace(/-/g, "").substring(0, 8), 16) % 10000).padStart(4, "0") : "0000"}
        </span>
      </div>

      {/* Claim text — Manjari 19px / 600 / 1.28 */}
      <p
        className="font-manjari line-clamp-3 flex-1"
        style={{ fontSize: 19, fontWeight: 600, lineHeight: 1.28, color: "#1B2A4A" }}
        lang={lang}
      >
        {claimText}
      </p>

      {/* Meta row: outlet · date · url_status chip */}
      <div
        className="flex items-center flex-wrap"
        style={{ gap: 8, fontFamily: "var(--font-manjari), sans-serif", fontSize: 12.5, color: "#8794AD", marginTop: "auto" }}
      >
        {claim.outlet && (
          <>
            <span style={{ color: "#4A5878", fontWeight: 600 }}>{claim.outlet.name}</span>
            <Dot />
          </>
        )}
        <span>{displayDate}</span>
        {urlStyle && urlStatus && (
          <>
            <Dot />
            <span
              style={{
                color: urlStyle.color,
                background: urlStyle.bg,
                borderRadius: 4,
                padding: "2px 7px",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                lineHeight: 1,
              }}
            >
              {t(strings.urlStatus[urlStatus])}
            </span>
          </>
        )}
        {!urlStatus && noteCount > 0 && (
          <>
            <Dot />
            <span>
              {noteCount}{" "}
              {lang === "ml"
                ? noteCount === 1 ? "കുറിപ്പ്" : "കുറിപ്പുകൾ"
                : noteCount === 1 ? "note" : "notes"}
            </span>
          </>
        )}
      </div>
    </Link>
  );
}
