"use client";

import { type NoteType } from "@/types";
import { strings } from "@/lib/strings";
import { useLang } from "@/contexts/lang-context";

const typeColors: Record<NoteType, { bg: string; text: string }> = {
  missing_context: { bg: "#FEF3C7", text: "#C4862A" },
  correction: { bg: "#FEE2E2", text: "#B82B2B" },
  supporting_source: { bg: "#D1FAE5", text: "#1A6B3C" },
  outdated: { bg: "#EDE9FE", text: "#8B5CF6" },
};

interface NoteTypeLabelProps {
  type: NoteType;
}

export function NoteTypeLabel({ type }: NoteTypeLabelProps) {
  const lang = useLang();
  const label = strings.noteType[type][lang];
  const { bg, text } = typeColors[type];

  return (
    <span
      className="inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold"
      style={{ backgroundColor: bg, color: text }}
    >
      {label}
    </span>
  );
}
