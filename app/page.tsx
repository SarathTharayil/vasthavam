import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase";
import { ClaimCard } from "@/components/claim-card";
import { HeadlineCard } from "@/components/headline-card";
import { type Claim, type Headline } from "@/types";
import { Archive, Search, Share2 } from "lucide-react";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const revalidate = 60;

async function getHomepageData() {
  const supabase = createServerSupabaseClient();

  const [
    { count: headlineCount },
    { count: claimCount },
    { count: outletCount },
    { data: recentClaims },
    { data: recentHeadlines },
  ] = await Promise.all([
    supabase
      .from("headlines")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("claims")
      .select("*", { count: "exact", head: true })
      .neq("status", "pending"),
    supabase
      .from("outlets")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("claims")
      .select(
        "*, outlet:outlets(id, name, slug, outlet_type), community_notes(id)"
      )
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("headlines")
      .select("*, outlet:outlets(id, name, slug, outlet_type)")
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  return {
    stats: {
      headlines: headlineCount ?? 0,
      claims: claimCount ?? 0,
      outlets: outletCount ?? 0,
    },
    recentClaims: (recentClaims ?? []) as unknown as Claim[],
    recentHeadlines: (recentHeadlines ?? []) as unknown as Headline[],
  };
}

export default async function HomePage() {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const { stats, recentClaims, recentHeadlines } = await getHomepageData();

  const howItWorks = [
    {
      icon: <Search size={24} className="text-minimal-primary" />,
      step: "01",
      title: t(strings.home.step1Title),
      desc: t(strings.home.step1Desc),
    },
    {
      icon: <Archive size={24} className="text-minimal-primary" />,
      step: "02",
      title: t(strings.home.step2Title),
      desc: t(strings.home.step2Desc),
    },
    {
      icon: <Share2 size={24} className="text-minimal-primary" />,
      step: "03",
      title: t(strings.home.step3Title),
      desc: t(strings.home.step3Desc),
    },
  ];

  return (
    <div className="bg-minimal-bg min-h-screen pb-6 text-minimal-text">
      {/* Hero */}
      <section className="px-4 pt-24 pb-10 sm:px-6 sm:pt-32 sm:pb-16">
        <div className="mx-auto max-w-7xl text-center">
          <h1
            className="text-5xl font-extrabold leading-tight tracking-tight text-minimal-text sm:text-6xl md:text-7xl"
            lang="ml"
          >
            {t(strings.home.heroHeading)}
          </h1>
          <p
            className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-minimal-muted sm:text-xl"
            lang="ml"
          >
            {t(strings.home.heroSubtext)}
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href="/submit"
              className="inline-flex h-12 items-center justify-center rounded-md bg-minimal-primary px-8 pt-1 text-base font-semibold leading-none text-white shadow-sm transition-opacity hover:opacity-90"
              lang="ml"
            >
              {t(strings.home.submitCta)}
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { value: stats.headlines, label: t(strings.home.statHeadlines) },
              { value: stats.claims, label: t(strings.home.statClaims) },
              { value: stats.outlets, label: t(strings.home.statOutlets) },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center justify-center rounded-md bg-white border border-minimal-border px-4 py-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <p className="text-3xl font-bold tracking-tight text-minimal-text">
                  {stat.value}
                </p>
                <p
                  className="mt-1 text-xs font-semibold uppercase tracking-widest text-minimal-muted"
                  lang="ml"
                >
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Claims */}
      <section className="px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-4 flex items-end justify-between border-b border-minimal-border pb-2">
            <h2
              className="text-2xl font-bold tracking-tight text-minimal-text sm:text-3xl"
              lang="ml"
            >
              {t(strings.home.recentClaimsHeading)}
            </h2>
            <Link
              href="/claims"
              className="text-sm font-medium text-minimal-muted transition-colors hover:text-minimal-primary"
              lang="ml"
            >
              {t(strings.home.viewAllClaims)} &rarr;
            </Link>
          </div>

          {recentClaims.length === 0 ? (
            <div className="rounded-md border border-minimal-border bg-white px-4 py-6 text-center shadow-sm">
              <p className="text-minimal-muted" lang="ml">
                {t(strings.home.noClaimsYet)}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recentClaims.map((claim) => (
                <ClaimCard
                  key={claim.id}
                  claim={claim}
                  noteCount={
                    Array.isArray(
                      (claim as Claim & { community_notes?: { id: string }[] })
                        .community_notes
                    )
                      ? (
                          (
                            claim as Claim & {
                              community_notes?: { id: string }[];
                            }
                          ).community_notes ?? []
                        ).length
                      : 0
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recent Headlines */}
      <section className="mt-4 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-4 flex items-end justify-between border-b border-minimal-border pb-2">
            <h2
              className="text-2xl font-bold tracking-tight text-minimal-text sm:text-3xl"
              lang="ml"
            >
              {t(strings.home.recentHeadlinesHeading)}
            </h2>
            <Link
              href="/headlines"
              className="text-sm font-medium text-minimal-muted transition-colors hover:text-minimal-primary"
              lang="ml"
            >
              {t(strings.home.viewAllHeadlines)} &rarr;
            </Link>
          </div>

          {recentHeadlines.length === 0 ? (
            <div className="rounded-md border border-minimal-border bg-white px-4 py-6 text-center shadow-sm">
              <p className="text-minimal-muted" lang="ml">
                {t(strings.home.noHeadlinesYet)}
              </p>
              <Link
                href="/submit"
                className="mt-2 inline-block text-sm font-medium text-minimal-primary hover:underline"
                lang="ml"
              >
                {t(strings.common.submitFirst)}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {recentHeadlines.map((headline) => (
                <HeadlineCard key={headline.id} headline={headline} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="mt-4 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <h2
            className="mb-6 text-center text-3xl font-extrabold tracking-tight text-minimal-text sm:text-4xl"
            lang="ml"
          >
            {t(strings.home.howItWorksHeading)}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {howItWorks.map((item) => (
              <div key={item.step} className="flex flex-col items-start gap-2 rounded-md border border-minimal-border bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-md border border-minimal-border bg-minimal-primary-light text-minimal-primary">
                  {item.icon}
                </div>
                <h3
                  className="text-xl font-bold tracking-tight text-minimal-text"
                  lang="ml"
                >
                  {item.title}
                </h3>
                <p
                  className="text-sm leading-relaxed text-minimal-muted"
                  lang="ml"
                >
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Submit CTA */}
      <section className="mb-10 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-7xl rounded-md bg-minimal-primary-light px-6 py-12 text-center shadow-sm sm:px-8">
          <div className="relative z-10">
            <p className="text-sm font-bold uppercase tracking-widest text-minimal-primary" lang="ml">
              {t(strings.home.ctaQuestion)}
            </p>
            <p
              className="mt-2 text-3xl font-extrabold tracking-tight text-minimal-text sm:text-4xl"
              lang="ml"
            >
              {t(strings.home.ctaStatement)}
            </p>
            <Link
              href="/submit"
              className="mt-8 inline-flex h-14 items-center justify-center rounded-md bg-minimal-primary px-10 pt-1 text-lg font-bold leading-none text-white shadow-md transition-transform hover:scale-105"
              lang="ml"
            >
              {t(strings.home.submitCta)}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
