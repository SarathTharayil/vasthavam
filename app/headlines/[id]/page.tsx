import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase";
import { VerdictBadge } from "@/components/verdict-badge";
import { OutletBadge } from "@/components/outlet-badge";
import { ImageLightbox } from "@/components/image-lightbox";
import { ShareButtons } from "@/components/share-buttons";
import { type Headline, type Claim } from "@/types";
import { formatDate } from "@/lib/utils";
import { ExternalLink, CheckCircle } from "lucide-react";
import type { Metadata } from "next";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const revalidate = 300;

interface Props {
  params: { id: string };
  searchParams: { submitted?: string };
}

const urlStatusConfig = {
  live: { labelKey: "live" as const, className: "bg-green-100 text-brand-green" },
  deleted: { labelKey: "deleted" as const, className: "bg-red-100 text-brand-red" },
  edited: { labelKey: "edited" as const, className: "bg-yellow-100 text-gold" },
  unknown: { labelKey: "unknown" as const, className: "bg-gray-100 text-slate" },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createServerSupabaseClient();
  const { data } = await supabase
    .from("headlines")
    .select("headline_text, image_url, outlet:outlets(name)")
    .eq("id", params.id)
    .single();

  if (!data) return { title: "Not Found" };

  const title = (data.headline_text as string).slice(0, 60);
  const outletName = (data.outlet as { name?: string } | null)?.name;
  const description = outletName
    ? `Archived headline from ${outletName} — tracked on Vasthavam`
    : "Archived headline — tracked on Vasthavam";

  return {
    title,
    description,
    openGraph: {
      title: `${title} — Vasthavam`,
      description,
      images: data.image_url
        ? [{ url: data.image_url, width: 1200, height: 630 }]
        : [],
    },
  };
}

export default async function HeadlinePage({ params, searchParams }: Props) {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const supabase = createServerSupabaseClient();
  const { data } = await supabase
    .from("headlines")
    .select(
      `*, outlet:outlets(*),
      headline_claims(claim:claims(*, outlet:outlets(*)))`
    )
    .eq("id", params.id)
    .eq("is_published", true)
    .single();

  if (!data) notFound();

  const headline = data as unknown as Headline & {
    headline_claims: { claim: Claim }[];
  };

  const linkedClaims = (headline.headline_claims ?? [])
    .map((hc) => hc.claim)
    .filter(Boolean);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vasthavam.in";
  const shareUrl = `${siteUrl}/headlines/${headline.id}`;
  const statusConfig = urlStatusConfig[headline.url_status];

  return (
    <div className="min-h-screen bg-minimal-bg text-minimal-text">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Submitted success banner */}
        {searchParams.submitted === "1" && (
          <div className="mb-6 flex items-center gap-3 rounded-md bg-minimal-primary-light px-5 py-4">
            <CheckCircle size={20} className="shrink-0 text-minimal-primary" />
            <div>
              <p className="font-manjari font-bold text-minimal-text" lang="ml">
                {t(strings.headlineDetail.archivedBannerTitle)}
              </p>
              <p className="font-manjari text-sm text-minimal-primary" lang="ml">
                {t(strings.headlineDetail.archivedBannerDesc)}
              </p>
            </div>
          </div>
        )}

        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 font-manjari text-sm text-minimal-muted">
          <Link href="/" className="hover:text-minimal-primary" lang="ml">
            {t(strings.common.home)}
          </Link>
          <span>/</span>
          <Link href="/headlines" className="hover:text-minimal-primary" lang="ml">
            {t(strings.headlineDetail.breadcrumb)}
          </Link>
          {headline.outlet && (
            <>
              <span>/</span>
              <span className="text-minimal-text font-bold">{headline.outlet.name}</span>
            </>
          )}
        </nav>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_1.2fr] lg:gap-12">
          {/* Left Column: Image */}
          <div>
            <div className="sticky top-28">
              <ImageLightbox src={headline.image_url} alt={headline.headline_text} />
              <p className="mt-2 text-center font-manjari text-xs text-minimal-muted" lang="ml">
                {t(strings.headlineDetail.clickToEnlarge)}
              </p>
            </div>
          </div>

          {/* Right Column: Details */}
          <div className="flex flex-col md:pl-6 lg:pl-10">
            {/* Outlet badge */}
            {headline.outlet && (
              <div className="mb-3">
                <OutletBadge outlet={headline.outlet} />
              </div>
            )}

            {/* Headline text */}
            <h1 className="mb-6 font-manjari text-2xl font-bold leading-tight text-minimal-text sm:text-3xl lg:text-4xl">
              {headline.headline_text}
            </h1>

            {/* Metadata & Source Links Block */}
            <div className="mb-8 flex flex-col overflow-hidden rounded-md border border-minimal-border bg-white shadow-sm">
              <div className="flex flex-wrap gap-x-6 gap-y-3 px-5 py-4 font-manjari text-sm text-minimal-muted">
                <span className="flex flex-col gap-1" lang="ml">
                  <span className="text-xs font-bold uppercase tracking-wider text-minimal-text">{t(strings.headlineDetail.submittedDate)}</span>
                  <span>{formatDate(headline.created_at)}</span>
                </span>
                {headline.approximate_date && (
                  <span className="flex flex-col gap-1" lang="ml">
                    <span className="text-xs font-bold uppercase tracking-wider text-minimal-text">{t(strings.headlineDetail.approximateDate)}</span>
                    <span>{formatDate(headline.approximate_date)}</span>
                  </span>
                )}
                <span className="flex flex-col gap-1" lang="ml">
                  <span className="text-xs font-bold uppercase tracking-wider text-minimal-text">{t(strings.headlineDetail.submittedBy)}</span>
                  <span>{t(strings.common.anonymous)}</span>
                </span>
              </div>

              {(headline.source_url || headline.archive_url || headline.wayback_url) && (
                <div className="space-y-3 border-t border-minimal-border bg-minimal-primary-light px-5 py-4">
                  <h3 className="font-manjari text-sm font-bold text-minimal-primary" lang="ml">Source Links</h3>
                  {headline.source_url && (
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-md px-2.5 py-1 font-manjari text-xs font-bold ${statusConfig.className}`}
                        lang="ml"
                      >
                        {t(strings.urlStatus[statusConfig.labelKey])}
                      </span>
                      <a
                        href={headline.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-manjari text-sm font-bold text-minimal-primary hover:underline"
                      >
                        Original Source <ExternalLink size={14} />
                      </a>
                    </div>
                  )}
                  {headline.archive_url && (
                    <div>
                      <a
                        href={headline.archive_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-manjari text-sm font-bold text-minimal-primary hover:underline"
                        lang="ml"
                      >
                        {t(strings.headlineDetail.archivePhLink)} <ExternalLink size={14} />
                      </a>
                    </div>
                  )}
                  {headline.wayback_url && (
                    <div>
                      <a
                        href={headline.wayback_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-manjari text-sm font-bold text-minimal-primary hover:underline"
                        lang="ml"
                      >
                        {t(strings.headlineDetail.waybackLink)} <ExternalLink size={14} />
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Linked claims */}
            <section className="mb-8 rounded-md border border-minimal-border bg-white p-5 shadow-sm">
              <h2
                className="mb-4 font-manjari text-base font-bold text-minimal-text"
                lang="ml"
              >
                {t(strings.headlineDetail.linkedClaimsHeading)}
              </h2>
              {linkedClaims.length === 0 ? (
                <p className="font-manjari text-sm text-minimal-muted" lang="ml">
                  {t(strings.headlineDetail.noLinkedClaims)}
                </p>
              ) : (
                <div className="space-y-3">
                  {linkedClaims.map((claim) => (
                    <Link
                      key={claim.id}
                      href={`/claims/${claim.id}`}
                      className="flex items-start gap-3 rounded-md border border-minimal-border bg-minimal-bg p-3 transition-colors hover:border-minimal-primary/50 hover:bg-minimal-primary-light/30"
                    >
                      <VerdictBadge status={claim.status} size="sm" />
                      <p className="font-noto-serif text-sm leading-relaxed text-minimal-text">
                        {claim.claim_text}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Share */}
            <section className="rounded-md border border-minimal-border bg-white p-5 shadow-sm">
              <h2
                className="mb-3 font-manjari text-base font-bold text-minimal-text"
                lang="ml"
              >
                {t(strings.share.shareThisArchive)}
              </h2>
              <ShareButtons url={shareUrl} claimText={headline.headline_text} />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
