"use client";

import { type ClaimStatus } from "@/types";
import { strings } from "@/lib/strings";
import { useLang } from "@/contexts/lang-context";

const statusConfig: Record<
  ClaimStatus,
  { bg: string; text: string; label: string; labelMl: string }
> = {
  true: { bg: "#1A6B3C", text: "#ffffff", label: strings.verdict.true.en, labelMl: strings.verdict.true.ml },
  mostly_true: { bg: "#0F6B6B", text: "#ffffff", label: strings.verdict.mostly_true.en, labelMl: strings.verdict.mostly_true.ml },
  half_true: { bg: "#5B7FA6", text: "#ffffff", label: strings.verdict.half_true.en, labelMl: strings.verdict.half_true.ml },
  misleading: { bg: "#C4862A", text: "#ffffff", label: strings.verdict.misleading.en, labelMl: strings.verdict.misleading.ml },
  false: { bg: "#B82B2B", text: "#ffffff", label: strings.verdict.false.en, labelMl: strings.verdict.false.ml },
  unverifiable: { bg: "#6B7280", text: "#ffffff", label: strings.verdict.unverifiable.en, labelMl: strings.verdict.unverifiable.ml },
  outdated: { bg: "#8B5CF6", text: "#ffffff", label: strings.verdict.outdated.en, labelMl: strings.verdict.outdated.ml },
  pending: { bg: "#9CA3AF", text: "#1B2A4A", label: strings.verdict.pending.en, labelMl: strings.verdict.pending.ml },
};

interface VerdictBadgeProps {
  status: ClaimStatus;
  size?: "sm" | "md" | "lg";
}

export function VerdictBadge({ status, size = "md" }: VerdictBadgeProps) {
  const lang = useLang();
  const config = statusConfig[status] ?? statusConfig.pending;
  const label = lang === "ml" ? config.labelMl : config.label;

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-[10px] py-1 text-[11px]",
    lg: "px-4 py-2 text-sm",
  };

  return (
    <span
      className={`inline-block rounded-full font-bold uppercase tracking-[0.05em] ${sizeClasses[size]}`}
      style={{ backgroundColor: config.bg, color: config.text }}
    >
      {label}
    </span>
  );
}
