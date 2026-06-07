import Link from "next/link";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export function Footer() {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];

  const footerLinks = [
    { href: "/methodology", label: t(strings.footer.methodology) },
    { href: "/submit", label: t(strings.footer.submitHeadline) },
    { href: "/outlets", label: t(strings.footer.outletProfiles) },
    { href: "/claims", label: t(strings.footer.claims) },
  ];

  return (
    <footer className="bg-minimal-card border-t border-minimal-border text-minimal-text">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Brand */}
          <div>
            <p className="text-xl font-bold tracking-tight">Vasthavam</p>
            <p className="text-sm text-minimal-muted" lang={lang}>
              {t(strings.footer.brandDescription)}
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-col gap-2">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-minimal-muted transition-colors hover:text-minimal-text"
                lang={lang}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Independence notice */}
          <div>
            <p className="text-sm leading-relaxed text-minimal-muted" lang={lang}>
              {t(strings.footer.independenceNotice)}
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-minimal-border pt-6">
          <p className="text-center text-xs font-medium text-minimal-muted/60" lang={lang}>
            {t(strings.footer.copyright)}
          </p>
        </div>
      </div>
    </footer>
  );
}
