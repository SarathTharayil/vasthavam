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
    .select("*, outlet:outlets(id, name, slug, outlet_type)");

  if (selectedOutlet) {
    const outlet = (outlets ?? []).find((o) => o.slug === selectedOutlet);
    if (outlet) query = query.eq("outlet_id", outlet.id);
  }

  const cursor = searchParams.cursor ? decodeCursor(searchParams.cursor) : null;
  if (cursor) {
    query = query.lt("created_at", cursor.createdAt);
  }

  const { data: headlines } = await query
    .order("created_at", { ascending: false })
    .limit(PAGE_SIZE + 1);

  const hasMore = (headlines?.length ?? 0) > PAGE_SIZE;
  const displayHeadlines = ((headlines ?? []) as unknown as Headline[]).slice(
    0,
    PAGE_SIZE
  );

  const lastHeadline = displayHeadlines[displayHeadlines.length - 1];
  const nextCursor =
    hasMore && lastHeadline
      ? Buffer.from(
          JSON.stringify({
            createdAt: lastHeadline.created_at,
            id: lastHeadline.id,
          })
        ).toString("base64")
      : null;

  function buildUrl(params: Record<string, string | undefined>) {
    const p = new URLSearchParams();
    const merged = {
      outlet: selectedOutlet || undefined,
      ...params,
    };
    Object.entries(merged).forEach(([k, v]) => {
      if (v) p.set(k, v);
    });
    const qs = p.toString();
    return `/headlines${qs ? `?${qs}` : ""}`;
  }

  return (
    <div className="min-h-screen bg-minimal-bg text-minimal-text">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h1
            className="font-manjari text-3xl font-bold text-minimal-text sm:text-4xl"
            lang="ml"
          >
            {t(strings.headlinesPage.pageTitle)}
          </h1>
          <Link
            href="/submit"
            className="rounded-md bg-minimal-primary px-4 py-2 font-manjari text-sm font-bold text-white transition-opacity hover:opacity-90"
            lang="ml"
          >
            {t(strings.headlinesPage.addButton)}
          </Link>
        </div>

        {/* Outlet filter */}
        <div className="mb-8 -mx-4 flex overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 gap-2 scrollbar-hide">
          <Link
            href={buildUrl({ outlet: undefined, cursor: undefined })}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 font-manjari text-sm font-bold transition-colors ${
              !selectedOutlet
                ? "bg-minimal-text text-white"
                : "bg-white text-minimal-muted border border-minimal-border hover:bg-minimal-bg hover:text-minimal-text"
            }`}
            lang="ml"
          >
            {t(strings.common.all)}
          </Link>
          {(outlets ?? []).map((outlet) => (
            <Link
              key={outlet.id}
              href={buildUrl({ outlet: outlet.slug, cursor: undefined })}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 font-manjari text-sm font-bold transition-colors ${
                selectedOutlet === outlet.slug
                  ? "bg-minimal-text text-white"
                  : "bg-white text-minimal-muted border border-minimal-border hover:bg-minimal-bg hover:text-minimal-text"
              }`}
            >
              {outlet.name}
            </Link>
          ))}
        </div>

        {displayHeadlines.length === 0 ? (
          <div className="rounded-md border border-minimal-border bg-white px-6 py-16 text-center shadow-sm">
            <p className="font-manjari text-minimal-muted" lang="ml">
              {t(strings.headlinesPage.noHeadlines)}
            </p>
            <Link
              href="/submit"
              className="mt-4 inline-block font-manjari text-sm font-bold text-minimal-primary hover:underline"
              lang="ml"
            >
              {t(strings.common.submitFirst)}
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              {displayHeadlines.map((headline) => (
                <HeadlineCard key={headline.id} headline={headline} variant="large" />
              ))}
            </div>

            {hasMore && nextCursor && (
              <div className="mt-10 text-center">
                <Link
                  href={buildUrl({ cursor: nextCursor })}
                  className="inline-block rounded-md border border-minimal-primary bg-white px-6 py-2.5 font-manjari text-sm font-bold text-minimal-primary shadow-sm transition-colors hover:bg-minimal-primary hover:text-white"
                  lang="ml"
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
