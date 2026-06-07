import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase";
import { ClaimCard } from "@/components/claim-card";
import { type Claim, type ClaimStatus } from "@/types";
import { decodeCursor } from "@/lib/utils";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

const VERDICT_KEYS: ClaimStatus[] = [
  "true", "mostly_true", "half_true", "misleading", "false", "unverifiable", "outdated",
];

const VERDICT_COLORS: Record<ClaimStatus, string> = {
  true: "#1A6B3C",
  mostly_true: "#0F6B6B",
  half_true: "#5B7FA6",
  misleading: "#C4862A",
  false: "#B82B2B",
  unverifiable: "#6B7280",
  outdated: "#8B5CF6",
  pending: "#9CA3AF",
};

interface SearchParams {
  status?: string;
  outlet?: string;
  sort?: string;
  cursor?: string;
}

export default async function ClaimsPage({ searchParams }: { searchParams: SearchParams }) {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const supabase = createServerSupabaseClient();

  const { data: outlets } = await supabase
    .from("outlets")
    .select("id, name, slug")
    .order("name");

  const selectedStatus = (searchParams.status ?? "") as ClaimStatus | "";
  const selectedOutlet = searchParams.outlet ?? "";
  const sort = searchParams.sort ?? "newest";

  // Active statuses: if a specific one is chosen use it, otherwise all non-pending
  const activeStatuses: ClaimStatus[] = selectedStatus
    ? [selectedStatus]
    : VERDICT_KEYS;

  let query = supabase
    .from("claims")
    .select("*, outlet:outlets(id, name, slug, outlet_type), community_notes(id), headline_claims(headline:headlines(id, headline_text, image_url, url_status))")
    .in("status", activeStatuses);

  if (selectedOutlet) {
    const outlet = (outlets ?? []).find((o) => o.slug === selectedOutlet);
    if (outlet) query = query.eq("outlet_id", outlet.id);
  }

  const cursor = searchParams.cursor ? decodeCursor(searchParams.cursor) : null;
  if (cursor) {
    query = sort === "oldest"
      ? query.gt("created_at", cursor.createdAt)
      : query.lt("created_at", cursor.createdAt);
  }

  if (sort === "oldest") query = query.order("created_at", { ascending: true });
  else if (sort === "updated") query = query.order("updated_at", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  const { data: claims } = await query.limit(PAGE_SIZE + 1);

  const hasMore = (claims?.length ?? 0) > PAGE_SIZE;
  const displayClaims = ((claims ?? []) as unknown as Claim[]).slice(0, PAGE_SIZE);

  const lastClaim = displayClaims[displayClaims.length - 1];
  const nextCursor =
    hasMore && lastClaim
      ? Buffer.from(JSON.stringify({ createdAt: lastClaim.created_at, id: lastClaim.id })).toString("base64")
      : null;

  function buildUrl(params: Record<string, string | undefined>) {
    const p = new URLSearchParams();
    const merged = {
      status: selectedStatus || undefined,
      outlet: selectedOutlet || undefined,
      sort: sort !== "newest" ? sort : undefined,
      ...params,
    };
    Object.entries(merged).forEach(([k, v]) => { if (v) p.set(k, v); });
    const qs = p.toString();
    return `/claims${qs ? `?${qs}` : ""}`;
  }

  const sortLabels: Record<string, string> = {
    newest: t(strings.claimsPage.sortNewest),
    oldest: t(strings.claimsPage.sortOldest),
    updated: t(strings.claimsPage.sortUpdated),
  };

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
              {t(strings.claimsPage.pageTitle)}
            </h1>
            {displayClaims.length > 0 && (
              <p className="font-manjari text-[13px] text-[#8794AD] flex-shrink-0" lang={lang}>
                {displayClaims.length}{hasMore ? "+" : ""}{" "}
                {displayClaims.length === 1
                  ? t(strings.claimsPage.resultSingular)
                  : t(strings.claimsPage.resultPlural)}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row gap-8">
        {/* ── LEFT PANE: FILTERS ── */}
        <div className="w-full md:w-[240px] flex-shrink-0 space-y-8">
          
          {/* Verdict Filter */}
          <div>
            <h3 className="font-manjari text-[11px] font-bold tracking-[0.1em] uppercase text-[#8794AD] mb-3">
              {t(strings.claimsPage.verdictFilter)}
            </h3>
            <div className="flex flex-col gap-2">
              <Link
                href={buildUrl({ status: undefined, cursor: undefined })}
                className={`inline-flex items-center font-manjari text-[13px] font-semibold rounded-[8px] px-3 py-2 border transition-colors ${
                  !selectedStatus
                    ? "bg-navy text-white border-navy"
                    : "bg-white text-[#4A5878] border-[#D1D9E6] hover:border-[#8794AD]"
                }`}
                lang={lang}
              >
                {t(strings.common.all)}
              </Link>
              {VERDICT_KEYS.map((key) => {
                const isActive = selectedStatus === key;
                const color = VERDICT_COLORS[key];
                return (
                  <Link
                    key={key}
                    href={buildUrl({ status: isActive ? undefined : key, cursor: undefined })}
                    className={`inline-flex items-center gap-2 font-manjari text-[13px] font-semibold rounded-[8px] px-3 py-2 border transition-colors ${
                      isActive ? "text-white border-transparent" : "bg-white text-[#4A5878] border-[#D1D9E6] hover:border-[#8794AD]"
                    }`}
                    style={isActive ? { backgroundColor: color, borderColor: color } : undefined}
                    lang={lang}
                  >
                    {!isActive && <span className="w-2.5 h-2.5 rounded-[2px] flex-shrink-0" style={{ background: color }} />}
                    {t(strings.verdict[key])}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Outlet Filter */}
          <div>
            <h3 className="font-manjari text-[11px] font-bold tracking-[0.1em] uppercase text-[#8794AD] mb-3">
              {t(strings.claimsPage.outletFilter)}
            </h3>
            <div className="flex flex-col gap-2">
              <Link
                href={buildUrl({ outlet: undefined, cursor: undefined })}
                className={`inline-flex items-center font-manjari text-[13px] font-semibold rounded-[8px] px-3 py-2 border transition-colors ${
                  !selectedOutlet ? "bg-navy text-white border-navy" : "bg-white text-[#4A5878] border-[#D1D9E6] hover:border-[#8794AD]"
                }`}
                lang={lang}
              >
                {t(strings.common.all)}
              </Link>
              {(outlets ?? []).map((outlet) => (
                <Link
                  key={outlet.id}
                  href={buildUrl({ outlet: outlet.slug, cursor: undefined })}
                  className={`inline-flex items-center font-manjari text-[13px] font-semibold rounded-[8px] px-3 py-2 border transition-colors ${
                    selectedOutlet === outlet.slug ? "bg-navy text-white border-navy" : "bg-white text-[#4A5878] border-[#D1D9E6] hover:border-[#8794AD]"
                  }`}
                >
                  {outlet.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Sort Filter */}
          <div>
            <h3 className="font-manjari text-[11px] font-bold tracking-[0.1em] uppercase text-[#8794AD] mb-3">
              {t(strings.claimsPage.sortFilter)}
            </h3>
            <div className="flex flex-col gap-2">
              {(["newest", "oldest", "updated"] as const).map((s) => (
                <Link
                  key={s}
                  href={buildUrl({ sort: s, cursor: undefined })}
                  className={`inline-flex items-center font-manjari text-[13px] font-semibold rounded-[8px] px-3 py-2 border transition-colors ${
                    sort === s ? "bg-navy text-white border-navy" : "bg-white text-[#4A5878] border-[#D1D9E6] hover:border-[#8794AD]"
                  }`}
                  lang={lang}
                >
                  {sortLabels[s]}
                </Link>
              ))}
            </div>
          </div>

        </div>

        {/* ── RIGHT PANE: RESULTS ── */}
        <div className="flex-1 min-w-0">
          {displayClaims.length === 0 ? (
            <div className="rounded-[10px] border border-[#D1D9E6] bg-white px-6 py-16 text-center">
              <p className="font-manjari text-[#8794AD]" lang={lang}>
                {t(strings.claimsPage.noResults)}
              </p>
              <Link
                href="/claims"
                className="mt-3 inline-block font-manjari text-sm font-semibold text-teal hover:underline"
                lang={lang}
              >
                {t(strings.common.all)} →
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-[18px]">
                {displayClaims.map((claim) => {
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

              {hasMore && nextCursor && (
                <div className="pt-6 text-center">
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
    </div>
  );
}
