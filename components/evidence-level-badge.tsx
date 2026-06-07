"use client";

import { strings } from "@/lib/strings";
import { useLang } from "@/contexts/lang-context";

interface EvidenceLevelBadgeProps {
  level: 1 | 2 | 3 | 4 | 5;
}

const levelColors = {
  1: { bg: "#1B2A4A", text: "#ffffff" },
  2: { bg: "#0F6B6B", text: "#ffffff" },
  3: { bg: "#3B82F6", text: "#ffffff" },
  4: { bg: "#6B7280", text: "#ffffff" },
  5: { bg: "#D1D9E6", text: "#4A5568" },
} as const;

export function EvidenceLevelBadge({ level }: EvidenceLevelBadgeProps) {
  const lang = useLang();
  const label = strings.evidenceLevel[level][lang];
  const { bg, text } = levelColors[level];

  return (
    <span
      className="inline-block rounded-full px-2 py-0.5 text-[11px] font-bold"
      style={{ backgroundColor: bg, color: text }}
    >
      L{level} · {label}
    </span>
  );
}
