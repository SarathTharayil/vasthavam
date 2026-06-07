import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase";
import { HeadlineCard } from "@/components/headline-card";
import { type Headline } from "@/types";
import { decodeCursor } from "@/lib/utils";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

interface SearchParams {
  cursor?: string;
  outlet?: string;
}

export default async function HeadlinesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const supabase = createServerSupabaseClient();

  const { data: outlets } = await supabase
    .from("outlets")
    .select("id, name, slug")
    .order("name");

  const selectedOutlet = searchParams.outlet ?? "";

  let query = supabase
    .from("headlines")
    .select("*, outlet:outlets(id, name, slug, outlet_type)")
    .eq("is_published", true);

  if (selectedOutlet) {
    const outlet = (outlets ?? []).find((o) => o.slug === selectedOutlet);
    if (outlet) query = query.eq("outlet_id", outlet.id);
  }

  const cursor = searchParams.cursor ? decodeCursor(searchParams.cursor) : null;
  if (cursor) query = query.lt("created_at", cursor.createdAt);

  const { data: headlines, count: totalCount } = await query
    .order("created_at", { ascending: false })
    .limit(PAGE_SIZE + 1);

  const hasMore = (headlines?.length ?? 0) > PAGE_SIZE;
  const displayHeadlines = ((headlines ?? []) as unknown as Headline[]).slice(0, PAGE_SIZE);

  const lastHeadline = displayHeadlines[displayHeadlines.length - 1];
  const nextCursor =
    hasMore && lastHeadline
      ? Buffer.from(
          JSON.stringify({ createdAt: lastHeadline.created_at, id: lastHeadline.id })
        ).toString("base64")
      : null;

  function buildUrl(params: Record<string, string | undefined>) {
    const p = new URLSearchParams();
    const merged = { outlet: selectedOutlet || undefined, ...params };
    Object.entries(merged).forEach(([k, v]) => { if (v) p.set(k, v); });
    const qs = p.toString();
    return `/headlines${qs ? `?${qs}` : ""}`;
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* ── PAGE HEADER ── */}
      <div className="border-b border-[#D1D9E6] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
          <div className="flex items-center justify-between gap-4">
            <h1
              className="font-manjari font-bold text-[22px] sm:text-[26px] tracking-[-0.01em] text-navy"
              lang={lang}
            >
              {t(strings.headlinesPage.pageTitle)}
            </h1>
            <Link
              href="/submit"
              className="inline-flex items-center gap-2 bg-teal hover:bg-teal-dark text-white font-manjari font-semibold text-[13px] px-4 py-2 rounded-[8px] transition-colors whitespace-nowrap"
              lang={lang}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              {t(strings.headlinesPage.addButton)}
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* ── OUTLET FILTER PILLS ── */}
        {(outlets ?? []).length > 0 && (
          <div className="flex overflow-x-auto scrollbar-hide gap-2 mb-7 pb-0.5 sm:flex-wrap">
            <Link
              href={buildUrl({ outlet: undefined, cursor: undefined })}
              className={`flex-shrink-0 inline-flex items-center font-manjari text-[13px] font-semibold rounded-[8px] px-[14px] py-2 border transition-colors whitespace-nowrap ${
                !selectedOutlet
                  ? "bg-navy text-white border-navy"
                  : "bg-white text-[#4A5878] border-[#D1D9E6] hover:border-[#8794AD]"
              }`}
              lang={lang}
            >
              {t(strings.common.all)}
            </Link>
            {(outlets ?? []).map((outlet) => (
              <Link
                key={outlet.id}
                href={buildUrl({ outlet: outlet.slug, cursor: undefined })}
                className={`flex-shrink-0 inline-flex items-center font-manjari text-[13px] font-semibold rounded-[8px] px-[14px] py-2 border transition-colors whitespace-nowrap ${
                  selectedOutlet === outlet.slug
                    ? "bg-navy text-white border-navy"
                    : "bg-white text-[#4A5878] border-[#D1D9E6] hover:border-[#8794AD]"
                }`}
              >
                {outlet.name}
              </Link>
            ))}
          </div>
        )}

        {/* ── GRID ── */}
        {displayHeadlines.length === 0 ? (
          <div className="rounded-[10px] border border-[#D1D9E6] bg-white px-6 py-16 text-center">
            <p className="font-manjari text-[#8794AD]" lang={lang}>
              {t(strings.headlinesPage.noHeadlines)}
            </p>
            <Link
              href="/submit"
              className="mt-4 inline-block font-manjari text-sm font-semibold text-teal hover:underline"
              lang={lang}
            >
              {t(strings.common.submitFirst)}
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[18px]">
              {displayHeadlines.map((headline) => (
                <HeadlineCard key={headline.id} headline={headline} variant="archive" />
              ))}
            </div>

            {hasMore && nextCursor && (
              <div className="mt-10 text-center">
                <Link
                  href={buildUrl({ cursor: nextCursor })}
                  className="inline-flex items-center gap-2 rounded-[8px] border border-[#D1D9E6] bg-white px-6 py-2.5 font-manjari text-[13px] font-semibold text-navy hover:bg-[#F9FAFB] hover:border-[#8794AD] transition-colors"
                  lang={lang}
                >
                  {t(strings.common.loadMore)}
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
