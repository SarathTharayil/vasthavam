import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase";
import { HeadlineCard } from "@/components/headline-card";
import { ClaimCard } from "@/components/claim-card";
import { type Headline, type Claim } from "@/types";
import { decodeCursor } from "@/lib/utils";
import { ExternalLink, AlertCircle, Clock } from "lucide-react";
import type { Metadata } from "next";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const revalidate = 300;

const PAGE_SIZE = 12;

interface Props {
  params: { slug: string };
  searchParams: { cursor?: string; claims_cursor?: string };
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
  return { title: `${data.name} — ${strings.outletsPage.pageTitle[lang]}` };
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

  // Paginated headlines
  const hCursor = searchParams.cursor ? decodeCursor(searchParams.cursor) : null;
  let hQuery = supabase
    .from("headlines")
    .select("*, outlet:outlets(*)")
    .eq("outlet_id", outlet.id);

  if (hCursor) hQuery = hQuery.lt("created_at", hCursor.createdAt);

  const { data: headlines } = await hQuery
    .order("created_at", { ascending: false })
    .limit(PAGE_SIZE + 1);

  const headlinesHasMore = (headlines?.length ?? 0) > PAGE_SIZE;
  const displayHeadlines = ((headlines ?? []) as unknown as Headline[]).slice(0, PAGE_SIZE);
  const lastH = displayHeadlines[displayHeadlines.length - 1];
  const nextHCursor =
    headlinesHasMore && lastH
      ? Buffer.from(JSON.stringify({ createdAt: lastH.created_at, id: lastH.id })).toString("base64")
      : null;

  // Claims
  const { data: claims } = await supabase
    .from("claims")
    .select("*, outlet:outlets(*)")
    .eq("outlet_id", outlet.id)
    .order("created_at", { ascending: false })
    .limit(PAGE_SIZE);

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <nav className="mb-4 flex items-center gap-2 font-manjari text-sm text-slate">
            <Link href="/" className="hover:text-teal" lang="ml">{t(strings.common.home)}</Link>
            <span>/</span>
            <Link href="/outlets" className="hover:text-teal" lang="ml">{t(strings.outletProfile.breadcrumb)}</Link>
            <span>/</span>
            <span className="text-navy">{outlet.name}</span>
          </nav>
          <h1 className="font-manjari text-3xl font-bold text-navy sm:text-4xl">
            {outlet.name}
          </h1>
          {outlet.name_malayalam && (
            <p className="mt-1 font-manjari text-lg text-slate" lang="ml">
              {outlet.name_malayalam}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-teal-light px-2.5 py-1 font-manjari text-xs font-medium text-teal" lang="ml">
              {t(strings.outletType[outlet.outlet_type as keyof typeof strings.outletType] ?? { ml: outlet.outlet_type, en: outlet.outlet_type })}
            </span>
            {outlet.founded_year && (
              <span className="font-manjari text-sm text-slate" lang="ml">
                {t(strings.outletProfile.founded)} {outlet.founded_year}
              </span>
            )}
            {outlet.website_url && (
              <a
                href={outlet.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-manjari text-sm text-teal hover:underline"
              >
                {outlet.website_url.replace(/^https?:\/\//, "")} <ExternalLink size={12} />
              </a>
            )}
          </div>
        </div>

        {/* Editor notice */}
        <div className="mb-6 flex items-start gap-3 rounded-lg bg-teal-light px-4 py-4">
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-teal" />
          <p className="font-manjari text-sm text-teal" lang="ml">
            {t(strings.outletProfile.editorNotice)}
          </p>
        </div>

        {/* Profile info */}
        <div className="mb-8 rounded-xl border border-border bg-white p-6 space-y-5">
          {outlet.ownership && (
            <div>
              <h2 className="mb-1 font-manjari text-base font-bold text-navy" lang="ml">
                {t(strings.outletProfile.ownershipHeading)}
              </h2>
              <p className="font-noto-serif text-sm leading-relaxed text-navy">
                {outlet.ownership}
                {outlet.ownership_source_url && (
                  <a
                    href={outlet.ownership_source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 inline-flex items-center gap-0.5 font-manjari text-xs text-teal hover:underline"
                    lang="ml"
                  >
                    {t(strings.common.sourceLink)}
                  </a>
                )}
              </p>
            </div>
          )}

          {outlet.political_connections && (
            <div>
              <h2 className="mb-1 font-manjari text-base font-bold text-navy" lang="ml">
                {t(strings.outletProfile.politicalHeading)}
              </h2>
              <p className="font-noto-serif text-sm leading-relaxed text-navy">
                {outlet.political_connections}
                {outlet.political_connections_source_url && (
                  <a
                    href={outlet.political_connections_source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 inline-flex items-center gap-0.5 font-manjari text-xs text-teal hover:underline"
                    lang="ml"
                  >
                    {t(strings.common.sourceLink)}
                  </a>
                )}
              </p>
            </div>
          )}

          <div>
            <h2 className="mb-1 font-manjari text-base font-bold text-navy" lang="ml">
              {t(strings.outletProfile.editorialHeading)}
            </h2>
            {outlet.editorial_policy_url ? (
              <a
                href={outlet.editorial_policy_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-manjari text-sm text-teal hover:underline"
                lang="ml"
              >
                {t(strings.outletProfile.editorialLink)} <ExternalLink size={12} />
              </a>
            ) : (
              <p className="font-manjari text-sm text-slate" lang="ml">
                {t(strings.outletProfile.noEditorialPolicy)}
              </p>
            )}
          </div>
        </div>

        {/* Phase 2 notice */}
        <div className="mb-8 flex items-start gap-3 rounded-lg border border-border bg-white px-4 py-4">
          <Clock size={18} className="mt-0.5 shrink-0 text-slate" />
          <p className="font-manjari text-sm text-slate" lang="ml">
            <strong className="text-navy">{t(strings.outletProfile.phase2Label)}</strong>{" "}
            {t(strings.outletProfile.phase2Desc)}
          </p>
        </div>

        {/* Headlines */}
        <section className="mb-10">
          <h2 className="mb-5 font-manjari text-2xl font-bold text-navy" lang="ml">
            {strings.outletProfile.headlinesSectionTitle(outlet.name)[lang]}
          </h2>
          {displayHeadlines.length === 0 ? (
            <div className="rounded-lg border border-border bg-white px-6 py-12 text-center">
              <p className="mb-4 font-manjari text-slate" lang="ml">
                {t(strings.outletProfile.noHeadlines)}
              </p>
              <Link
                href="/submit"
                className="inline-block rounded-full bg-teal px-5 py-2 font-manjari text-sm font-medium text-white hover:bg-teal/90"
                lang="ml"
              >
                {t(strings.common.submitFirst)}
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {displayHeadlines.map((h) => (
                  <HeadlineCard key={h.id} headline={h} />
                ))}
              </div>
              {headlinesHasMore && nextHCursor && (
                <div className="mt-6 text-center">
                  <Link
                    href={`/outlets/${params.slug}?cursor=${nextHCursor}`}
                    className="inline-block rounded-full border border-teal px-6 py-2.5 font-manjari text-sm font-medium text-teal hover:bg-teal hover:text-white"
                    lang="ml"
                  >
                    {t(strings.common.loadMore)}
                  </Link>
                </div>
              )}
            </>
          )}
        </section>

        {/* Claims */}
        <section>
          <h2 className="mb-5 font-manjari text-2xl font-bold text-navy" lang="ml">
            {strings.outletProfile.claimsSectionTitle(outlet.name)[lang]}
          </h2>
          {(claims ?? []).length === 0 ? (
            <p className="font-manjari text-sm text-slate" lang="ml">
              {t(strings.outletProfile.noClaims)}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {((claims ?? []) as unknown as Claim[]).map((claim) => (
                <ClaimCard key={claim.id} claim={claim} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
