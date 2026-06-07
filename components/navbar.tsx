"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useLang } from "@/contexts/lang-context";
import { LangToggle } from "@/components/lang-toggle";
import { strings } from "@/lib/strings";

const navLinks = [
  { href: "/claims", labelKey: "claims" as const },
  { href: "/headlines", labelKey: "headlines" as const },
  { href: "/outlets", labelKey: "outlets" as const },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const lang = useLang();
  const t = (s: { ml: string; en: string }) => s[lang];

  return (
    <header className="fixed top-0 z-50 w-full border-b border-minimal-border bg-minimal-card shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Wordmark */}
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-minimal-text"
          style={{ letterSpacing: "-0.02em" }}
        >
          വാസ്തവം
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-bold text-minimal-muted transition-colors hover:text-minimal-text"
              lang="ml"
            >
              {t(strings.nav[link.labelKey])}
            </Link>
          ))}
        </nav>

        {/* Submit CTA + lang toggle */}
        <div className="flex items-center gap-3">
          <Link
            href="/search"
            className="p-1.5 rounded-[6px] text-minimal-muted hover:text-minimal-text hover:bg-minimal-bg transition-colors"
            aria-label="Search"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </Link>
          <LangToggle />
          <Link
            href="/submit"
            className="hidden sm:inline-flex h-10 items-center justify-center rounded-md bg-minimal-primary px-6 pt-1 text-sm font-medium leading-none text-white transition-opacity hover:opacity-90"
            lang={lang}
          >
            {t(strings.nav.submitHeadline)}
          </Link>

          {/* Mobile menu toggle */}
          <button
            className="rounded p-1 text-minimal-text transition-colors hover:bg-minimal-bg md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-minimal-border bg-minimal-card px-4 pb-2 md:hidden">
          <nav className="flex flex-col gap-1 pt-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded px-3 py-2 text-base font-bold text-minimal-text hover:bg-minimal-bg"
                lang="ml"
                onClick={() => setMobileOpen(false)}
              >
                {t(strings.nav[link.labelKey])}
              </Link>
            ))}
            <Link
              href="/submit"
              className="mt-2 flex h-11 items-center justify-center rounded-md bg-minimal-primary px-4 pt-1 text-sm font-medium leading-none text-white"
              lang="ml"
              onClick={() => setMobileOpen(false)}
            >
              {t(strings.nav.submitHeadline)}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
