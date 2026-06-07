import type { Metadata } from "next";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = {
  title: strings.methodology.pageTitle.ml,
};

const evidenceLevels = [
  {
    n: "L1",
    key: "level1Title" as const,
    descKey: "level1Desc" as const,
    weight: 100,
    color: "#1A6B3C",
    bg: "#E7F1EC",
    badge: "ഏറ്റവും ഭാരം",
    badgeEn: "Strongest",
  },
  { n: "L2", key: "level2Title" as const, descKey: null, weight: 80, color: "#0F6B6B", bg: "#E6F4F4" },
  { n: "L3", key: "level3Title" as const, descKey: null, weight: 60, color: "#41506e", bg: "#EDEFF3" },
  { n: "L4", key: "level4Title" as const, descKey: null, weight: 40, color: "#C4862A", bg: "#F7EFE0" },
  {
    n: "L5",
    key: "level5Title" as const,
    descKey: "level5Desc" as const,
    weight: 10,
    color: "#B82B2B",
    bg: "#F7E7E7",
    badge: "വിധിക്ക് ഉപയോഗിക്കില്ല",
    badgeEn: "Never for verdicts",
  },
] as const;

const verdictKeys = [
  { key: "true" as const, color: "#1A6B3C", bg: "#E7F1EC" },
  { key: "mostly_true" as const, color: "#0F6B6B", bg: "#E6F4F4" },
  { key: "half_true" as const, color: "#5B7FA6", bg: "#EDF1F7" },
  { key: "misleading" as const, color: "#C4862A", bg: "#F7EFE0" },
  { key: "false" as const, color: "#B82B2B", bg: "#F7E7E7" },
  { key: "unverifiable" as const, color: "#6B7280", bg: "#EDEFF3" },
  { key: "outdated" as const, color: "#8B5CF6", bg: "#F3EEFF" },
  { key: "pending" as const, color: "#9CA3AF", bg: "#F3F4F6" },
];

const proseSections = [
  {
    headingKey: "communityHeading" as const,
    bodyKey: "communityBody" as const,
  },
  {
    headingKey: "outletsHeading" as const,
    bodyKey: "outletsBody" as const,
  },
  {
    headingKey: "independenceHeading" as const,
    bodyKey: "independenceBody" as const,
  },
];

export default function MethodologyPage() {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* ── PAGE HEADER ── */}
      <div className="border-b border-[#D1D9E6] bg-white">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <span className="block font-manjari text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#8794AD] mb-3">
            {lang === "ml" ? "ഞങ്ങളെ കുറിച്ച്" : "About us"}
          </span>
          <h1
            className="font-manjari font-bold text-[36px] sm:text-[48px] leading-[1.08] tracking-[-0.02em] text-navy max-w-[20ch]"
            lang={lang}
          >
            {t(strings.methodology.pageTitle)}
          </h1>
          <p className="font-manjari text-[16px] text-[#4A5878] mt-4 max-w-[60ch] leading-relaxed" lang={lang}>
            {t(strings.methodology.howIntro)}
          </p>
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-12 space-y-14">

        {/* ── EVIDENCE HIERARCHY ── */}
        <section>
          <h2
            className="font-manjari font-bold text-[26px] text-navy mb-2"
            lang={lang}
          >
            {t(strings.methodology.howHeading)}
          </h2>
          <p className="font-manjari text-[14px] text-[#8794AD] mb-6" lang={lang}>
            {lang === "ml"
              ? "ഞങ്ങൾ ഉപയോഗിക്കുന്ന അഞ്ച്-നില തെളിവ് ഘടന — L1 ഏറ്റവും ശക്തം, L5 ഒരിക്കലും ഒറ്റയ്ക്ക് ഉപയോഗിക്കില്ല"
              : "Five-level evidence hierarchy — L1 is strongest, L5 is never used alone for a verdict"}
          </p>

          <div className="space-y-3">
            {evidenceLevels.map((item) => (
              <div
                key={item.n}
                className="flex items-start gap-4 rounded-[10px] border border-[#D1D9E6] bg-white p-5 sm:p-6"
              >
                {/* Level badge */}
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-[8px] grid place-items-center font-manjari font-bold text-[13px]"
                  style={{ backgroundColor: item.bg, color: item.color }}
                >
                  {item.n}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start gap-2 mb-1">
                    <p className="font-manjari font-semibold text-[15px] text-navy leading-snug" lang={lang}>
                      {t(strings.methodology[item.key])}
                    </p>
                    {"badge" in item && item.badge && (
                      <span
                        className="inline-block font-manjari text-[11px] font-bold px-2 py-0.5 rounded-[5px]"
                        style={{ backgroundColor: item.bg, color: item.color }}
                        lang={lang}
                      >
                        {lang === "ml" ? item.badge : item.badgeEn}
                      </span>
                    )}
                  </div>
                  {item.descKey && (
                    <p className="font-manjari text-[13.5px] text-[#4A5878] leading-relaxed" lang={lang}>
                      {t(strings.methodology[item.descKey])}
                    </p>
                  )}
                </div>

                {/* Weight bar */}
                <div className="flex-shrink-0 hidden sm:flex flex-col items-end gap-1 w-20">
                  <div className="w-full h-[6px] bg-[#EEF1F6] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${item.weight}%`, backgroundColor: item.color }}
                    />
                  </div>
                  <span className="font-manjari text-[11px] text-[#8794AD]">{item.weight}%</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── VERDICT DEFINITIONS ── */}
        <section>
          <h2
            className="font-manjari font-bold text-[26px] text-navy mb-6"
            lang={lang}
          >
            {t(strings.methodology.verdictDefsHeading)}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {verdictKeys.map((item) => (
              <div
                key={item.key}
                className="rounded-[10px] border border-[#D1D9E6] bg-white p-5"
              >
                <span
                  className="inline-block font-manjari text-[11px] font-bold px-[10px] py-[5px] rounded-[6px] text-white mb-3 uppercase tracking-[0.07em]"
                  style={{ backgroundColor: item.color }}
                  lang={lang}
                >
                  {t(strings.verdict[item.key])}
                </span>
                <p className="font-manjari text-[14px] text-[#4A5878] leading-relaxed" lang={lang}>
                  {t(strings.methodology.verdictDefs[item.key])}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── PROSE SECTIONS ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {proseSections.map((sec) => (
            <section
              key={sec.headingKey}
              className="rounded-[10px] border border-[#D1D9E6] bg-white p-6"
            >
              <h2
                className="font-manjari font-bold text-[20px] text-navy mb-3"
                lang={lang}
              >
                {t(strings.methodology[sec.headingKey])}
              </h2>
              <p
                className="font-manjari text-[14px] text-[#4A5878] leading-[1.7]"
                lang={lang}
              >
                {t(strings.methodology[sec.bodyKey])}
              </p>
            </section>
          ))}
        </div>

      </div>
    </div>
  );
}
