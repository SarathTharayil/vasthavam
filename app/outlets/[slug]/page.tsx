import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase";
import { HeadlineCard } from "@/components/headline-card";
import { ClaimCard } from "@/components/claim-card";
import { type Headline, type Claim } from "@/types";
import { decodeCursor } from "@/lib/utils";
import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const revalidate = 300;

const PAGE_SIZE = 12;

interface Props {
  params: { slug: string };
  searchParams: { cursor?: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = getLang();
  const supabase = createServerSupabaseClient();
  const { data } = await supabase
    .from("outlets")
    .select("name, name_malayalam")
    .eq("slug", params.slug)
    .single();
  if (!data) return { title: "Not Found" };
  const title = `${data.name} — ${strings.outletsPage.pageTitle[lang]}`;
  const description = `Fact-check record for ${data.name}${data.name_malayalam ? ` (${data.name_malayalam})` : ""} — archived headlines and verified claims on Vasthavam.`;
  return {
    title,
    description,
    openGraph: { title, description },
  };
}

export default async function OutletProfilePage({ params, searchParams }: Props) {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const supabase = createServerSupabaseClient();

  const { data: outlet } = await supabase
    .from("outlets")
    .select("*")
    .eq("slug", params.slug)
    .single();

  if (!outlet) notFound();

  // Paginated headlines query
  const hCursor = searchParams.cursor ? decodeCursor(searchParams.cursor) : null;
  let hQuery = supabase
    .from("headlines")
    .select("*, outlet:outlets(*)")
    .eq("outlet_id", outlet.id)
    .eq("is_published", true);
  if (hCursor) hQuery = hQuery.lt("created_at", hCursor.createdAt);

  // Parallel: verdict counts + headlines + recent claims
  const [
    { count: totalClaims },
    { count: trueClaims },
    { count: falseClaims },
    { count: misleadingClaims },
    { count: unprovenClaims },
    { data: headlinesRaw },
    { data: claims },
  ] = await Promise.all([
    supabase
      .from("claims")
      .select("*", { count: "exact", head: true })
      .eq("outlet_id", outlet.id)
      .neq("status", "pending"),
    supabase
      .from("claims")
      .select("*", { count: "exact", head: true })
      .eq("outlet_id", outlet.id)
      .in("status", ["true", "mostly_true"]),
    supabase
      .from("claims")
      .select("*", { count: "exact", head: true })
      .eq("outlet_id", outlet.id)
      .eq("status", "false"),
    supabase
      .from("claims")
      .select("*", { count: "exact", head: true })
      .eq("outlet_id", outlet.id)
      .in("status", ["misleading", "half_true"]),
    supabase
      .from("claims")
      .select("*", { count: "exact", head: true })
      .eq("outlet_id", outlet.id)
      .eq("status", "unverifiable"),
    hQuery.order("created_at", { ascending: false }).limit(PAGE_SIZE + 1),
    supabase
      .from("claims")
      .select("*, outlet:outlets(*)")
      .eq("outlet_id", outlet.id)
      .neq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(PAGE_SIZE),
  ]);

  const tc = totalClaims ?? 0;
  const trueN = trueClaims ?? 0;
  const falseN = falseClaims ?? 0;
  const misleadN = misleadingClaims ?? 0;
  const unprovenN = unprovenClaims ?? 0;

  const headlinesHasMore = (headlinesRaw?.length ?? 0) > PAGE_SIZE;
  const displayHeadlines = ((headlinesRaw ?? []) as unknown as Headline[]).slice(0, PAGE_SIZE);
  const lastH = displayHeadlines[displayHeadlines.length - 1];
  const nextHCursor =
    headlinesHasMore && lastH
      ? Buffer.from(
          JSON.stringify({ createdAt: lastH.created_at, id: lastH.id })
        ).toString("base64")
      : null;

  // Distribution percentages
  const distBar =
    tc > 0
      ? {
          true: Math.round((trueN / tc) * 100),
          false: Math.round((falseN / tc) * 100),
          misleading: Math.round((misleadN / tc) * 100),
          unproven: Math.max(
            0,
            100 -
              Math.round((trueN / tc) * 100) -
              Math.round((falseN / tc) * 100) -
              Math.round((misleadN / tc) * 100)
          ),
        }
      : null;

  // Outlet initials for logo
  const initials = outlet.name
    .split(" ")
    .slice(0, 2)
    .map((w: string) => w[0] ?? "")
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-[9px] font-manjari text-[13px] text-[#8794AD] pt-6">
          <Link href="/" className="text-[#4A5878] hover:text-navy transition-colors" lang={lang}>
            {t(strings.common.home)}
          </Link>
          <span className="text-[#D1D9E6]">/</span>
          <Link href="/outlets" className="text-[#4A5878] hover:text-navy transition-colors" lang={lang}>
            {t(strings.outletProfile.breadcrumb)}
          </Link>
          <span className="text-[#D1D9E6]">/</span>
          <span className="text-navy font-semibold">{outlet.name}</span>
        </nav>

        {/* Outlet header */}
        <header className="flex items-start gap-[22px] py-[30px] pb-[26px]">
          <div className="w-[64px] h-[64px] lg:w-[76px] lg:h-[76px] rounded-[14px] bg-navy text-white grid place-items-center flex-shrink-0 font-manjari font-bold text-[26px] lg:text-[34px]">
            {initials}
          </div>
          <div>
            <h1 className="font-manjari font-bold text-[30px] lg:text-[42px] tracking-[-0.01em] text-navy leading-tight">
              {outlet.name}
            </h1>
            {outlet.name_malayalam && (
              <p className="font-manjari text-base text-[#4A5878] mt-1" lang="ml">
                {outlet.name_malayalam}
              </p>
            )}
            <div className="flex items-center gap-2.5 flex-wrap mt-3 font-manjari text-[14px] text-[#4A5878]">
              <span className="font-bold text-navy" lang={lang}>
                {t(
                  strings.outletType[
                    outlet.outlet_type as keyof typeof strings.outletType
                  ] ?? { ml: outlet.outlet_type, en: outlet.outlet_type }
                )}
              </span>
              {outlet.founded_year && (
                <>
                  <span className="w-[3px] h-[3px] rounded-full bg-[#8794AD] flex-shrink-0" />
                  <span lang={lang}>
                    {t(strings.outletProfile.founded)} {outlet.founded_year}
                  </span>
                </>
              )}
              {outlet.website_url && (
                <>
                  <span className="w-[3px] h-[3px] rounded-full bg-[#8794AD] flex-shrink-0" />
                  <a
                    href={outlet.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-teal hover:underline"
                  >
                    {outlet.website_url.replace(/^https?:\/\//, "")}
                    <ExternalLink size={12} />
                  </a>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Scorecard */}
        <div className="grid grid-cols-2 lg:grid-cols-5 border border-[#D1D9E6] rounded-[10px] bg-white overflow-hidden mb-3">
          {[
            { num: tc, label: t(strings.outletProfile.scorecardTotal), colorClass: "text-navy" },
            { num: trueN, label: t(strings.outletProfile.scorecardTrue), colorClass: "text-[#1A6B3C]" },
            { num: falseN, label: t(strings.outletProfile.scorecardFalse), colorClass: "text-[#B82B2B]" },
            { num: misleadN, label: t(strings.outletProfile.scorecardMisleading), colorClass: "text-[#C4862A]" },
            { num: unprovenN, label: t(strings.outletProfile.scorecardUnproven), colorClass: "text-[#41506e]" },
          ].map((item, i) => (
            <div
              key={i}
              className="px-[22px] py-5"
              style={{
                borderRight: i < 4 ? "1px solid #E4E9F0" : undefined,
                borderBottom: "1px solid #E4E9F0",
              }}
            >
              <div className={`font-manjari font-bold text-[32px] leading-none tabular-nums ${item.colorClass}`}>
                {item.num}
              </div>
              <div className="font-manjari text-[12px] text-[#8794AD] mt-[9px]" lang={lang}>
                {item.label}
              </div>
            </div>
          ))}
        </div>

        {/* Verdict distribution bar */}
        {distBar ? (
          <div className="border border-[#D1D9E6] rounded-[10px] bg-white p-[22px] mb-10">
            <h3 className="font-manjari text-[11.5px] font-bold tracking-[0.12em] uppercase text-[#8794AD] mb-4">
              {t(strings.outletProfile.verdictDistribution)} · {tc}{" "}
              {t(strings.outletProfile.checks)}
            </h3>
            <div className="flex h-[14px] rounded-[5px] overflow-hidden gap-[2px]">
              {distBar.true > 0 && (
                <span
                  className="block h-full bg-[#1A6B3C]"
                  style={{ width: `${distBar.true}%` }}
                />
              )}
              {distBar.false > 0 && (
                <span
                  className="block h-full bg-[#B82B2B]"
                  style={{ width: `${distBar.false}%` }}
                />
              )}
              {distBar.misleading > 0 && (
                <span
                  className="block h-full bg-[#C4862A]"
                  style={{ width: `${distBar.misleading}%` }}
                />
              )}
              {distBar.unproven > 0 && (
                <span
                  className="block h-full bg-[#41506e]"
                  style={{ width: `${distBar.unproven}%` }}
                />
              )}
            </div>
            <div className="flex gap-5 flex-wrap mt-4 font-manjari text-[12.5px] text-[#4A5878]">
              {[
                { color: "#1A6B3C", label: t(strings.verdict.true), pct: distBar.true },
                { color: "#B82B2B", label: t(strings.verdict.false), pct: distBar.false },
                { color: "#C4862A", label: t(strings.verdict.misleading), pct: distBar.misleading },
                { color: "#41506e", label: t(strings.verdict.unverifiable), pct: distBar.unproven },
              ].map((item) => (
                <span key={item.label} className="flex items-center gap-[7px]">
                  <span
                    className="w-[10px] h-[10px] rounded-[3px] flex-shrink-0"
                    style={{ background: item.color }}
                  />
                  <span lang={lang}>{item.label}</span>
                  <b className="text-navy">{item.pct}%</b>
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="mb-10 border border-[#D1D9E6] rounded-[10px] bg-white p-[22px]">
            <p className="font-manjari text-[13px] text-[#8794AD]" lang={lang}>
              {t(strings.outletProfile.noClaims)}
            </p>
          </div>
        )}

        {/* Two-column body: main + sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-11 items-start pb-16">
          {/* ── MAIN ── */}
          <main>
            {/* Headlines section */}
            <div className="flex items-end justify-between gap-5 mb-[18px]">
              <div>
                <span className="block font-manjari text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#8794AD] mb-2">
                  {t(strings.outletProfile.fromThisOutlet)}
                </span>
                <h2 className="font-manjari text-[26px] font-bold text-navy">
                  {t(strings.outletProfile.archivedHeadlinesTitle)}
                </h2>
              </div>
              {displayHeadlines.length > 0 && (
                <Link
                  href={`/headlines?outlet=${outlet.slug}`}
                  className="flex-shrink-0 inline-flex items-center font-manjari font-semibold text-[13px] text-navy border border-[#D1D9E6] bg-white px-[13px] py-[7px] rounded-[8px] hover:bg-[#F9FAFB] hover:border-[#8794AD] transition-colors"
                  lang={lang}
                >
                  {t(strings.common.loadMore)}
                </Link>
              )}
            </div>

            {displayHeadlines.length === 0 ? (
              <div className="rounded-[10px] border border-[#D1D9E6] bg-white px-6 py-12 text-center">
                <p className="font-manjari text-[#8794AD] mb-4" lang={lang}>
                  {t(strings.outletProfile.noHeadlines)}
                </p>
                <Link
                  href="/submit"
                  className="inline-block rounded-[8px] bg-teal px-5 py-2 font-manjari text-sm font-semibold text-white hover:bg-teal-dark transition-colors"
                  lang={lang}
                >
                  {t(strings.common.submitFirst)}
                </Link>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-[18px]">
                  {displayHeadlines.map((h) => (
                    <HeadlineCard key={h.id} headline={h} variant="archive" />
                  ))}
                </div>
                {headlinesHasMore && nextHCursor && (
                  <div className="mt-6 text-center">
                    <Link
                      href={`/outlets/${params.slug}?cursor=${nextHCursor}`}
                      className="inline-flex items-center rounded-[8px] border border-teal px-6 py-2.5 font-manjari text-sm font-semibold text-teal hover:bg-teal hover:text-white transition-colors"
                      lang={lang}
                    >
                      {t(strings.common.loadMore)}
                    </Link>
                  </div>
                )}
              </>
            )}

            {/* Claims section */}
            {(claims ?? []).length > 0 && (
              <section className="mt-12">
                <div className="mb-[18px]">
                  <span className="block font-manjari text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#8794AD] mb-2">
                    {t(strings.outletProfile.breadcrumb)}
                  </span>
                  <h2 className="font-manjari text-[26px] font-bold text-navy">
                    {strings.outletProfile.claimsSectionTitle(outlet.name)[lang]}
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-[18px]">
                  {((claims ?? []) as unknown as Claim[]).map((claim) => (
                    <ClaimCard key={claim.id} claim={claim} />
                  ))}
                </div>
              </section>
            )}
          </main>

          {/* ── SIDEBAR ── */}
          <aside className="space-y-[18px]">
            {/* Ownership panel */}
            {outlet.ownership && (
              <div className="border border-[#D1D9E6] rounded-[10px] bg-white p-6">
                <h3 className="font-manjari text-[20px] font-bold text-navy mb-1.5">
                  {t(strings.outletProfile.ownershipHeading)}
                </h3>
                <p className="font-manjari text-[12.5px] text-[#8794AD] mb-[18px]">
                  {t(strings.outletProfile.ownershipSubtitle)}
                </p>
                <p className="font-noto-serif text-[14.5px] text-navy leading-relaxed">
                  {outlet.ownership}
                  {outlet.ownership_source_url && (
                    <a
                      href={outlet.ownership_source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 inline-flex items-center gap-1 font-manjari text-[12px] text-teal font-semibold hover:underline"
                    >
                      {t(strings.common.sourceLink)}
                      <ExternalLink size={11} />
                    </a>
                  )}
                </p>
                {outlet.editorial_policy_url && (
                  <div className="mt-4 pt-4 border-t border-[#E4E9F0]">
                    <p className="font-manjari text-[12.5px] text-[#8794AD] mb-1" lang={lang}>
                      {t(strings.outletProfile.editorialHeading)}
                    </p>
                    <a
                      href={outlet.editorial_policy_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-manjari text-[13px] font-semibold text-teal hover:underline"
                      lang={lang}
                    >
                      {t(strings.outletProfile.editorialLink)}
                      <ExternalLink size={12} />
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Political connections panel */}
            {outlet.political_connections && (
              <div className="border border-[#D1D9E6] rounded-[10px] bg-white p-6">
                <h3 className="font-manjari text-[20px] font-bold text-navy mb-1.5">
                  {t(strings.outletProfile.connectionsTitle)}
                </h3>
                <p className="font-manjari text-[12.5px] text-[#8794AD] mb-[18px]">
                  {t(strings.outletProfile.connectionsSubtitle)}
                </p>
                <div className="flex items-start gap-3 py-[15px]">
                  <span className="w-[26px] h-[26px] rounded-[7px] bg-[#EEF1F6] border border-[#E4E9F0] grid place-items-center flex-shrink-0 mt-0.5">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#4A5878"
                      strokeWidth="2"
                    >
                      <path d="M9 12l2 2 4-4M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
                    </svg>
                  </span>
                  <div>
                    <div className="font-manjari text-[14.5px] font-semibold text-navy" lang={lang}>
                      {t(strings.outletProfile.politicalHeading)}
                    </div>
                    <div className="font-noto-serif text-[14px] text-[#4A5878] mt-1 leading-[1.5]">
                      {outlet.political_connections}
                    </div>
                    {outlet.political_connections_source_url && (
                      <a
                        href={outlet.political_connections_source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-manjari text-[12px] text-teal inline-flex items-center gap-1 mt-2 hover:underline"
                      >
                        {t(strings.common.sourceLink)}
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Disclaimer */}
            <p className="font-manjari text-[12px] text-[#8794AD] leading-[1.6] bg-[#EEF1F6] border border-[#E4E9F0] rounded-[10px] px-[18px] py-4" lang={lang}>
              {t(strings.outletProfile.disclaimerText)}
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
