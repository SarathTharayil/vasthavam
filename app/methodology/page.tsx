import type { Metadata } from "next";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = {
  title: strings.methodology.pageTitle.ml,
};

const verdictKeys = [
  { key: "true" as const, color: "#1A6B3C" },
  { key: "mostly_true" as const, color: "#0F6B6B" },
  { key: "half_true" as const, color: "#5B7FA6" },
  { key: "misleading" as const, color: "#C4862A" },
  { key: "false" as const, color: "#B82B2B" },
  { key: "unverifiable" as const, color: "#6B7280" },
  { key: "outdated" as const, color: "#8B5CF6" },
  { key: "pending" as const, color: "#9CA3AF" },
];

export default function MethodologyPage() {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];

  const evidenceItems = [
    { n: "1", title: t(strings.methodology.level1Title), desc: t(strings.methodology.level1Desc) },
    { n: "2", title: t(strings.methodology.level2Title), desc: "" },
    { n: "3", title: t(strings.methodology.level3Title), desc: "" },
    { n: "4", title: t(strings.methodology.level4Title), desc: "" },
    { n: "5", title: t(strings.methodology.level5Title), desc: t(strings.methodology.level5Desc) },
  ];

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1
          className="mb-8 font-manjari text-3xl font-bold text-navy sm:text-4xl"
          lang={lang}
        >
          {t(strings.methodology.pageTitle)}
        </h1>

        <div className="space-y-10 font-noto-serif leading-relaxed text-navy">
          {/* How we fact-check */}
          <section>
            <h2 className="mb-4 font-manjari text-xl font-bold text-navy" lang={lang}>
              {t(strings.methodology.howHeading)}
            </h2>
            <p className="mb-4" lang={lang}>
              {t(strings.methodology.howIntro)}
            </p>
            <ol className="space-y-3">
              {evidenceItems.map((item) => (
                <li key={item.n} className="flex gap-3">
                  <span className="shrink-0 flex h-6 w-6 items-center justify-center rounded-full bg-teal text-xs font-bold text-white">
                    {item.n}
                  </span>
                  <span>
                    <strong lang={lang}>{item.title}</strong>
                    {item.desc && <span lang={lang}> — {item.desc}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {/* Verdict definitions */}
          <section>
            <h2 className="mb-4 font-manjari text-xl font-bold text-navy" lang={lang}>
              {t(strings.methodology.verdictDefsHeading)}
            </h2>
            <div className="space-y-4">
              {verdictKeys.map((item) => (
                <div key={item.key} className="flex items-start gap-3">
                  <span
                    className="mt-1 shrink-0 rounded-full px-2.5 py-1 font-manjari text-xs font-bold text-white"
                    style={{ backgroundColor: item.color }}
                    lang={lang}
                  >
                    {t(strings.verdict[item.key])}
                  </span>
                  <p className="text-sm" lang={lang}>
                    {t(strings.methodology.verdictDefs[item.key])}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Community notes */}
          <section>
            <h2 className="mb-4 font-manjari text-xl font-bold text-navy" lang={lang}>
              {t(strings.methodology.communityHeading)}
            </h2>
            <p lang={lang}>{t(strings.methodology.communityBody)}</p>
          </section>

          {/* Outlet profiles */}
          <section>
            <h2 className="mb-4 font-manjari text-xl font-bold text-navy" lang={lang}>
              {t(strings.methodology.outletsHeading)}
            </h2>
            <p lang={lang}>{t(strings.methodology.outletsBody)}</p>
          </section>

          {/* Independence */}
          <section>
            <h2 className="mb-4 font-manjari text-xl font-bold text-navy" lang={lang}>
              {t(strings.methodology.independenceHeading)}
            </h2>
            <p lang={lang}>{t(strings.methodology.independenceBody)}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
