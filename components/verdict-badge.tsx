"use client";

import { type ClaimStatus } from "@/types";
import { strings } from "@/lib/strings";
import { useLang } from "@/contexts/lang-context";

const statusConfig: Record<
  ClaimStatus,
  { bg: string; text: string; label: string; labelMl: string }
> = {
  true:         { bg: "#1A6B3C", text: "#fff", label: strings.verdict.true.en,         labelMl: strings.verdict.true.ml },
  mostly_true:  { bg: "#0F6B6B", text: "#fff", label: strings.verdict.mostly_true.en,  labelMl: strings.verdict.mostly_true.ml },
  half_true:    { bg: "#5B7FA6", text: "#fff", label: strings.verdict.half_true.en,     labelMl: strings.verdict.half_true.ml },
  misleading:   { bg: "#C4862A", text: "#fff", label: strings.verdict.misleading.en,   labelMl: strings.verdict.misleading.ml },
  false:        { bg: "#B82B2B", text: "#fff", label: strings.verdict.false.en,        labelMl: strings.verdict.false.ml },
  unverifiable: { bg: "#41506e", text: "#fff", label: strings.verdict.unverifiable.en, labelMl: strings.verdict.unverifiable.ml },
  outdated:     { bg: "#8B5CF6", text: "#fff", label: strings.verdict.outdated.en,     labelMl: strings.verdict.outdated.ml },
  pending:      { bg: "#9CA3AF", text: "#fff", label: strings.verdict.pending.en,      labelMl: strings.verdict.pending.ml },
};

interface VerdictBadgeProps {
  status: ClaimStatus;
  size?: "sm" | "md" | "lg";
}

const SIZE = {
  sm: { padding: "5px 9px",  fontSize: 11, dotSize: 6 },
  md: { padding: "6px 10px", fontSize: 11, dotSize: 6 },
  lg: { padding: "11px 18px",fontSize: 15, dotSize: 9 },
};

export function VerdictBadge({ status, size = "md" }: VerdictBadgeProps) {
  const lang = useLang();
  const config = statusConfig[status] ?? statusConfig.pending;
  const label = lang === "ml" ? config.labelMl : config.label;
  const s = SIZE[size];

  return (
    <span
      style={{
        backgroundColor: config.bg,
        color: config.text,
        padding: s.padding,
        fontSize: s.fontSize,
        fontWeight: 700,
        letterSpacing: "0.07em",
        textTransform: "uppercase",
        borderRadius: 6,
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        lineHeight: 1,
        whiteSpace: "nowrap",
      }}
    >
      {/* white square dot — matches design ::before spec */}
      <span
        style={{
          display: "inline-block",
          width: s.dotSize,
          height: s.dotSize,
          borderRadius: 2,
          background: "rgba(255,255,255,0.85)",
          flexShrink: 0,
        }}
      />
      {label}
    </span>
  );
}
