import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase";
import { ClaimCard } from "@/components/claim-card";
import { HeadlineCard } from "@/components/headline-card";
import { type Claim, type Headline } from "@/types";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const revalidate = 60;

async function getHomepageData() {
  const supabase = createServerSupabaseClient();

  const [
    { count: headlineCount },
    { count: claimCount },
    { count: outletCount },
    { count: trueCount },
    { count: falseCount },
    { count: misleadingCount },
    { count: unverifiableCount },
    { data: recentClaims },
    { data: recentHeadlines },
  ] = await Promise.all([
    supabase.from("headlines").select("*", { count: "exact", head: true }),
    supabase.from("claims").select("*", { count: "exact", head: true }).neq("status", "pending"),
    supabase.from("outlets").select("*", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("claims").select("*", { count: "exact", head: true }).eq("status", "true"),
    supabase.from("claims").select("*", { count: "exact", head: true }).eq("status", "false"),
    supabase.from("claims").select("*", { count: "exact", head: true }).eq("status", "misleading"),
    supabase.from("claims").select("*", { count: "exact", head: true }).eq("status", "unverifiable"),
    supabase
      .from("claims")
      .select("*, outlet:outlets(id, name, slug, outlet_type), community_notes(id), headline_claims(headline:headlines(id, headline_text, image_url, url_status))")
      .neq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("headlines")
      .select("*, outlet:outlets(id, name, slug, outlet_type)")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  return {
    stats: {
      headlines: headlineCount ?? 0,
      claims: claimCount ?? 0,
      outlets: outletCount ?? 0,
    },
    verdictCounts: {
      true: trueCount ?? 0,
      false: falseCount ?? 0,
      misleading: misleadingCount ?? 0,
      unverifiable: unverifiableCount ?? 0,
    },
    recentClaims: (recentClaims ?? []) as unknown as Claim[],
    recentHeadlines: (recentHeadlines ?? []) as unknown as Headline[],
  };
}

export default async function HomePage() {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const { stats, verdictCounts, recentClaims, recentHeadlines } = await getHomepageData();

  const today = new Date().toLocaleDateString(lang === "ml" ? "ml-IN" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const verdictPills = [
    { label: t(strings.common.all), href: "/claims", count: stats.claims },
    { label: t(strings.verdict.true), href: "/claims?status=true", color: "#1A6B3C", count: verdictCounts.true },
    { label: t(strings.verdict.false), href: "/claims?status=false", color: "#B82B2B", count: verdictCounts.false },
    { label: t(strings.verdict.misleading), href: "/claims?status=misleading", color: "#C4862A", count: verdictCounts.misleading },
    { label: t(strings.verdict.unverifiable), href: "/claims?status=unverifiable", color: "#41506e", count: verdictCounts.unverifiable },
  ];

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* ── HERO ── */}
      <section className="relative overflow-hidden bg-[#0A1428] text-white lg:min-h-[calc(100vh-70px)] lg:flex lg:flex-col lg:justify-center">
        {/* Background glow effects */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-teal/20 blur-[120px] pointer-events-none mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#1B2A4A] blur-[120px] pointer-events-none mix-blend-screen" />
        
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            opacity: 0.6,
          }}
        />
        
        <div className="relative z-10 w-full max-w-[1240px] mx-auto px-8 py-[80px] lg:py-[100px]">
          {/* Live dot + eyebrow */}
          <div className="flex items-center gap-3 mb-[24px]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange"></span>
            </span>
            <span className="font-manjari text-[12.5px] font-bold tracking-[0.15em] uppercase text-[#9FB0CE]">
              {t(strings.home.liveRecord)} · {today}
            </span>
          </div>

          <h1
            className="font-manjari font-bold text-[36px] sm:text-[46px] lg:text-[56px] leading-[1.05] tracking-[-0.02em] bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-[#9FB0CE] max-w-4xl"
            lang={lang}
          >
            {t(strings.home.heroHeading)}
          </h1>

          <p
            className="font-manjari text-[18px] sm:text-[20px] text-[#AABBD9] mt-[26px] leading-[1.6] max-w-2xl font-medium"
            lang={lang}
          >
            {t(strings.home.heroSubtext)}
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-10">
            <Link
              href="/claims"
              className="inline-flex items-center gap-2 bg-teal hover:bg-teal-dark text-white font-manjari font-bold text-[15px] px-[22px] py-[12px] rounded-[10px] shadow-[0_4px_14px_rgba(45,155,140,0.3)] hover:shadow-[0_6px_20px_rgba(45,155,140,0.4)] hover:-translate-y-0.5 transition-all duration-300"
              lang={lang}
            >
              {t(strings.home.browseCta)}
            </Link>
            <Link
              href="/methodology"
              className="inline-flex items-center gap-2 bg-white/5 backdrop-blur-sm text-white font-manjari font-bold text-[15px] px-[22px] py-[12px] rounded-[10px] border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300"
              lang={lang}
            >
              {t(strings.home.howWeVerifyCta)}
            </Link>
          </div>

          {/* Stats bar */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 rounded-[16px] bg-[#111A2C]/60 backdrop-blur-md border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.12)] lg:max-w-4xl overflow-hidden relative">
            {/* Top highlight line for the glassmorphism */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            
            {[
              { value: stats.headlines, label: t(strings.home.statHeadlines) },
              { value: stats.claims, label: t(strings.home.statClaims) },
              { value: stats.outlets, label: t(strings.home.statOutlets) },
            ].map((stat, i) => (
              <div
                key={i}
                className="px-8 py-[28px] relative group"
              >
                {/* Subtle hover gradient inside glass card */}
                <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                
                {i < 2 && (
                  <div className="hidden sm:block absolute right-0 top-[20%] bottom-[20%] w-[1px] bg-gradient-to-b from-transparent via-white/10 to-transparent" />
                )}
                <div className="block sm:hidden absolute bottom-0 left-[20%] right-[20%] h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                
                <div className="relative z-10 font-manjari font-bold text-[48px] text-white leading-none tabular-nums tracking-tight">
                  {stat.value.toLocaleString("en-IN")}
                </div>
                <div className="relative z-10 font-manjari font-semibold text-[13px] tracking-[0.05em] uppercase text-[#7385A6] mt-3" lang={lang}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CLAIMS ── */}
      <section className="pt-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
          {/* Section head */}
          <div className="flex items-end justify-between gap-5 mb-[22px]">
            <div>
              <span className="block font-manjari text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#8794AD] mb-2">
                {t(strings.home.theRecord)}
              </span>
              <h2
                className="font-manjari text-[26px] sm:text-[30px] font-bold text-navy tracking-[-0.01em]"
                lang={lang}
              >
                {t(strings.home.recentClaimsHeading)}
              </h2>
            </div>
            <Link
              href="/claims"
              className="flex-shrink-0 inline-flex items-center font-manjari font-semibold text-[13px] text-navy border border-[#D1D9E6] bg-white px-[13px] py-[7px] rounded-[8px] hover:bg-[#F9FAFB] hover:border-[#8794AD] transition-colors"
              lang={lang}
            >
              {t(strings.home.viewAllClaims)}
            </Link>
          </div>

          {/* Filter pills */}
          <div className="flex items-center gap-2.5 flex-wrap mb-[26px]">
            {verdictPills.map((pill) => (
              <Link
                key={pill.label}
                href={pill.href}
                className="inline-flex items-center gap-2 font-manjari text-[13px] font-semibold border border-[#D1D9E6] bg-white text-[#4A5878] rounded-[8px] px-[14px] py-2 hover:border-[#8794AD] transition-colors"
                lang={lang}
              >
                {pill.color && (
                  <span
                    className="w-[9px] h-[9px] rounded-[3px] flex-shrink-0"
                    style={{ background: pill.color }}
                  />
                )}
                {pill.label}
                {pill.count !== undefined && (
                  <span className="font-manjari text-[12px] text-[#8794AD] bg-[#EEF1F6] rounded-[5px] px-1.5 py-px font-semibold">
                    {pill.count.toLocaleString("en-IN")}
                  </span>
                )}
              </Link>
            ))}
          </div>

          {/* Claims grid */}
          {recentClaims.length === 0 ? (
            <div className="rounded-[10px] border border-[#D1D9E6] bg-white px-6 py-10 text-center">
              <p className="font-manjari text-[#8794AD]" lang={lang}>
                {t(strings.home.noClaimsYet)}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[18px]">
              {recentClaims.map((claim) => {
                const raw = claim as Claim & {
                  community_notes?: { id: string }[];
                  headline_claims?: { headline: { id: string; headline_text: string; image_url: string | null; url_status: import("@/types").UrlStatus } }[];
                };
                const firstHeadline = raw.headline_claims?.[0]?.headline ?? null;
                return (
                  <ClaimCard
                    key={claim.id}
                    claim={claim}
                    noteCount={Array.isArray(raw.community_notes) ? raw.community_notes.length : 0}
                    linkedHeadline={firstHeadline}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── HEADLINE ARCHIVE ── */}
      <section className="pt-16 pb-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
          {/* Section head */}
          <div className="flex items-end justify-between gap-5 mb-[22px]">
            <div>
              <span className="block font-manjari text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#8794AD] mb-2">
                {t(strings.home.headlineArchiveEyebrow)}
              </span>
              <h2
                className="font-manjari text-[26px] sm:text-[30px] font-bold text-navy tracking-[-0.01em]"
                lang={lang}
              >
                {t(strings.home.recentHeadlinesHeading)}
              </h2>
            </div>
            <Link
              href="/headlines"
              className="flex-shrink-0 inline-flex items-center font-manjari font-semibold text-[13px] text-navy border border-[#D1D9E6] bg-white px-[13px] py-[7px] rounded-[8px] hover:bg-[#F9FAFB] hover:border-[#8794AD] transition-colors"
              lang={lang}
            >
              {t(strings.home.viewAllHeadlines)}
            </Link>
          </div>

          {/* Archive grid */}
          {recentHeadlines.length === 0 ? (
            <div className="rounded-[10px] border border-[#D1D9E6] bg-white px-6 py-10 text-center">
              <p className="font-manjari text-[#8794AD]" lang={lang}>
                {t(strings.home.noHeadlinesYet)}
              </p>
              <Link
                href="/submit"
                className="mt-2 inline-block font-manjari text-sm font-semibold text-teal hover:underline"
                lang={lang}
              >
                {t(strings.common.submitFirst)}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-[18px]">
              {recentHeadlines.map((headline) => (
                <HeadlineCard key={headline.id} headline={headline} variant="archive" />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
