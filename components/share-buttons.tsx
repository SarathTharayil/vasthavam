"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { strings } from "@/lib/strings";
import { useLang } from "@/contexts/lang-context";

interface ShareButtonsProps {
  url: string;
  claimText?: string;
}

export function ShareButtons({ url, claimText }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const lang = useLang();
  const t = (s: { ml: string; en: string }) => s[lang];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  }

  const whatsappText = claimText
    ? `${claimText.slice(0, 80)}… — Vasthavam\n${url}`
    : url;

  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={handleCopy}
        className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 font-manjari text-sm text-navy transition-colors hover:bg-bg"
        lang="ml"
      >
        {copied ? <Check size={14} className="text-teal" /> : <Copy size={14} />}
        {copied ? t(strings.share.copied) : t(strings.share.copyLink)}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 font-manjari text-sm font-medium text-white hover:bg-[#25D366]/90"
        lang="ml"
      >
        {t(strings.share.whatsapp)}
      </a>
    </div>
  );
}
