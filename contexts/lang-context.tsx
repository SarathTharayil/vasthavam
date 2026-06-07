"use client";

import { createContext, useContext } from "react";
import type { Lang } from "@/lib/lang";

const LangContext = createContext<Lang>("ml");

export function LangProvider({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang(): Lang {
  return useContext(LangContext);
}
