import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase";
import { VerdictBadge } from "@/components/verdict-badge";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";
import { formatDateShort } from "@/lib/utils";
import type { Claim, Headline } from "@/types";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return { title: "Search" };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const q = (searchParams.q ?? "").trim();

  let claims: Claim[] = [];
  let headlines: Headline[] = [];

  if (q.length >= 2) {
    const supabase = createServerSupabaseClient();
    const pattern = `%${q}%`;

    const [{ data: claimsData }, { data: headlinesData }] = await Promise.all([
      supabase
        .from("claims")
        .select("id, claim_text, status, created_at, outlet:outlets(name)")
        .ilike("claim_text", pattern)
        .neq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("headlines")
        .select("id, headline_text, created_at, outlet:outlets(name)")
        .eq("is_published", true)
        .ilike("headline_text", pattern)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    claims = (claimsData ?? []) as unknown as Claim[];
    headlines = (headlinesData ?? []) as unknown as Headline[];
  }

  const totalResults = claims.length + headlines.length;
  const hasQuery = q.length >= 2;

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* Search header */}
      <div className="border-b border-[#D1D9E6] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
          <form method="GET" action="/search" className="flex gap-3 items-center">
            <div className="flex-1 relative">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8794AD] pointer-events-none"
                width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                name="q"
                defaultValue={q}
                autoFocus={!q}
                placeholder={t(strings.searchPage.placeholder)}
                className="w-full pl-10 pr-4 py-2.5 border border-[#D1D9E6] rounded-[8px] font-manjari text-[14px] text-navy outline-none focus:border-teal transition-colors bg-white"
                lang={lang}
              />
            </div>
            <button
              type="submit"
              className="flex-shrink-0 bg-navy text-white font-manjari font-semibold text-[13.5px] px-5 py-2.5 rounded-[8px] hover:bg-navy-90 transition-colors"
              lang={lang}
            >
              {t(strings.searchPage.pageTitle)}
            </button>
          </form>

          {hasQuery && (
            <p className="font-manjari text-[12.5px] text-[#8794AD] mt-2.5">
              {totalResults > 0
                ? `${totalResults} result${totalResults !== 1 ? "s" : ""} for "${q}"`
                : `No results for "${q}"`}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        {/* Empty state */}
        {!hasQuery && (
          <div className="text-center py-16">
            <p className="font-manjari font-bold text-[22px] text-navy mb-2" lang={lang}>
              {t(strings.searchPage.pageTitle)}
            </p>
            <p className="font-manjari text-[14px] text-[#8794AD]" lang={lang}>
              {t(strings.searchPage.placeholder)}
            </p>
          </div>
        )}

        {hasQuery && totalResults === 0 && (
          <div className="text-center py-16">
            <p className="font-manjari text-[15px] text-[#4A5878] mb-2" lang={lang}>
              {t(strings.searchPage.noResults)}
            </p>
            <p className="font-manjari text-[13px] text-[#8794AD]" lang={lang}>
              {t(strings.searchPage.tryAnother)}
            </p>
          </div>
        )}

        {/* Claims results */}
        {claims.length > 0 && (
          <section>
            <h2 className="font-manjari font-bold text-[20px] text-navy mb-4" lang={lang}>
              {t(strings.searchPage.claimsSection)}
              <span className="font-manjari font-normal text-[14px] text-[#8794AD] ml-2">
                ({claims.length})
              </span>
            </h2>
            <div className="space-y-2">
              {claims.map((c) => (
                <Link
                  key={c.id}
                  href={`/claims/${c.id}`}
                  className="flex items-start gap-3 bg-white border border-[#D1D9E6] rounded-[10px] p-4 hover:border-[#8794AD] hover:shadow-[0_4px_16px_rgba(27,42,74,0.07)] transition-all"
                >
                  <VerdictBadge status={c.status} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="font-manjari text-[15px] font-semibold text-navy leading-snug line-clamp-2">
                      {highlight(c.claim_text, q)}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 font-manjari text-[12px] text-[#8794AD]">
                      {c.outlet && (
                        <span className="font-semibold text-[#4A5878]">
                          {c.outlet.name}
                        </span>
                      )}
                      {c.outlet && <span>·</span>}
                      <span>{formatDateShort(c.created_at)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Headlines results */}
        {headlines.length > 0 && (
          <section>
            <h2 className="font-manjari font-bold text-[20px] text-navy mb-4" lang={lang}>
              {t(strings.searchPage.headlinesSection)}
              <span className="font-manjari font-normal text-[14px] text-[#8794AD] ml-2">
                ({headlines.length})
              </span>
            </h2>
            <div className="space-y-2">
              {headlines.map((h) => (
                <Link
                  key={h.id}
                  href={`/headlines/${h.id}`}
                  className="flex items-start gap-3 bg-white border border-[#D1D9E6] rounded-[10px] p-4 hover:border-[#8794AD] hover:shadow-[0_4px_16px_rgba(27,42,74,0.07)] transition-all"
                >
                  <span className="flex-shrink-0 w-8 h-8 rounded-[6px] bg-[#F0F2F5] flex items-center justify-center">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8794AD" strokeWidth="2" strokeLinecap="round">
                      <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>
                    </svg>
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-manjari text-[14px] font-semibold text-navy leading-snug line-clamp-2">
                      {highlight(h.headline_text, q)}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 font-manjari text-[12px] text-[#8794AD]">
                      {h.outlet && (
                        <span className="font-semibold text-[#4A5878]">
                          {h.outlet.name}
                        </span>
                      )}
                      {h.outlet && <span>·</span>}
                      <span>{formatDateShort(h.created_at)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function highlight(text: string, query: string): string {
  // Server-side we just return plain text; bold highlighting would need client component
  return text;
}
