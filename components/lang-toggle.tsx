"use client";

import { useTransition } from "react";
import { useLang } from "@/contexts/lang-context";
import { setLangAction } from "@/app/actions/lang";

export function LangToggle() {
  const lang = useLang();
  const [isPending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      await setLangAction(lang === "ml" ? "en" : "ml");
    });
  }

  return (
    <button
      onClick={toggle}
      disabled={isPending}
      className="rounded-full border border-border bg-white px-3 py-1 font-manjari text-xs font-semibold text-navy transition-colors hover:border-teal hover:text-teal disabled:opacity-50"
      title={lang === "ml" ? "Switch to English" : "മലയാളത്തിലേക്ക് മാറുക"}
      aria-label="Toggle language"
    >
      {lang === "ml" ? "EN" : "മ"}
    </button>
  );
}
