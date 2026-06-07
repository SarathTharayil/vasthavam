import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase";
import { VerdictBadge } from "@/components/verdict-badge";
import { OutletBadge } from "@/components/outlet-badge";
import { EvidenceLevelBadge } from "@/components/evidence-level-badge";
import { NoteTypeLabel } from "@/components/note-type-label";
import { HeadlineCard } from "@/components/headline-card";
import { CommunityNoteForm } from "@/components/community-note-form";
import { ShareButtons } from "@/components/share-buttons";
import { type Claim, type CommunityNote, type Headline } from "@/types";
import { formatDate, truncate } from "@/lib/utils";
import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const revalidate = 120;

interface Props {
  params: { id: string };
}

async function getClaim(id: string) {
  const supabase = createServerSupabaseClient();
  const { data } = await supabase
    .from("claims")
    .select(
      `*, outlet:outlets(*),
      community_notes(*),
      headline_claims(headline:headlines(*, outlet:outlets(*)))`
    )
    .eq("id", id)
    .single();
  return data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const claim = await getClaim(params.id);
  if (!claim) return { title: "Not Found" };
  const statusLabel = t(strings.verdict[claim.status as keyof typeof strings.verdict] ?? strings.verdict.pending);

  return {
    title: truncate(claim.claim_text, 60),
    description: `വിധി: ${statusLabel}. ${
      claim.verdict_summary ? truncate(claim.verdict_summary, 120) : ""
    }`,
    openGraph: {
      title: `${truncate(claim.claim_text, 60)} — Vasthavam`,
      description: `വിധി: ${statusLabel}. ${
        claim.verdict_summary ? truncate(claim.verdict_summary, 120) : ""
      }`,
      images: [
        {
          url: `/api/og?claim_id=${params.id}`,
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export default async function ClaimPage({ params }: Props) {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const rawClaim = await getClaim(params.id);
  if (!rawClaim) notFound();

  const claim = rawClaim as unknown as Claim & {
    community_notes: CommunityNote[];
    headline_claims: { headline: Headline }[];
  };

  const approvedNotes = (claim.community_notes ?? []).filter(
    (n) => n.status === "approved"
  );
  const linkedHeadlines = (claim.headline_claims ?? []).map((hc) => hc.headline).filter(Boolean);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vasthavam.in";
  const shareUrl = `${siteUrl}/claims/${claim.id}`;

  const evidenceSorted = [...(claim.evidence ?? [])].sort(
    (a, b) => a.level - b.level
  );

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 font-manjari text-sm text-slate">
          <Link href="/" className="hover:text-teal" lang="ml">
            {t(strings.common.home)}
          </Link>
          <span>/</span>
          <Link href="/claims" className="hover:text-teal" lang="ml">
            {t(strings.claimDetail.breadcrumb)}
          </Link>
          <span>/</span>
          <span className="text-navy">#{claim.id.slice(0, 8)}</span>
        </nav>

        {/* Claim header */}
        <div className="mb-8">
          <div className="mb-4">
            <VerdictBadge status={claim.status} size="lg" />
          </div>
          <h1 className="font-manjari text-2xl font-bold leading-tight text-navy sm:text-3xl">
            {claim.claim_text}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {claim.outlet && <OutletBadge outlet={claim.outlet} />}
            {claim.claim_type && (
              <span className="rounded-full bg-bg px-2.5 py-1 font-manjari text-xs font-medium text-slate ring-1 ring-border" lang="ml">
                {t(strings.claimType[claim.claim_type as keyof typeof strings.claimType] ?? { ml: claim.claim_type, en: claim.claim_type })}
              </span>
            )}
            {claim.date_of_claim && (
              <span className="font-manjari text-xs text-slate" lang="ml">
                {formatDate(claim.date_of_claim)}
              </span>
            )}
          </div>

          {claim.topic_tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {claim.topic_tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-teal-light px-2.5 py-0.5 font-manjari text-xs text-teal"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Verdict summary */}
        {claim.status !== "pending" && claim.verdict_summary && (
          <section className="mb-8 rounded-lg border border-border bg-white p-6">
            <h2
              className="mb-3 font-manjari text-lg font-bold text-navy"
              lang="ml"
            >
              {t(strings.claimDetail.verdictHeading)}
            </h2>
            <p className="font-noto-serif leading-relaxed text-navy">
              {claim.verdict_summary}
            </p>
            {claim.verdict_summary_malayalam && (
              <details className="mt-4">
                <summary className="cursor-pointer font-manjari text-sm text-teal hover:underline" lang="ml">
                  {t(strings.claimDetail.readInMalayalam)}
                </summary>
                <p className="mt-3 font-manjari leading-relaxed text-navy" lang="ml">
                  {claim.verdict_summary_malayalam}
                </p>
              </details>
            )}
          </section>
        )}

        {claim.status === "pending" && (
          <section className="mb-8 rounded-lg bg-teal-light px-5 py-4">
            <p className="font-manjari text-sm text-teal" lang="ml">
              {t(strings.claimDetail.pendingNotice)}
            </p>
          </section>
        )}

        {/* Evidence */}
        {evidenceSorted.length > 0 && (
          <section className="mb-8">
            <h2
              className="mb-4 font-manjari text-xl font-bold text-navy"
              lang="ml"
            >
              {t(strings.claimDetail.evidenceHeading)}
            </h2>
            <div className="space-y-3">
              {evidenceSorted.map((ev, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-2 rounded-lg border border-border bg-white p-4 sm:flex-row sm:items-start"
                >
                  <div className="shrink-0">
                    <EvidenceLevelBadge level={ev.level} />
                  </div>
                  <div className="flex-1">
                    <p className="font-noto-serif text-sm leading-relaxed text-navy">
                      {ev.description}
                    </p>
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 font-manjari text-xs text-teal hover:underline"
                    >
                      {t(strings.common.viewSource)} <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Linked headlines */}
        <section className="mb-8">
          <h2
            className="mb-4 font-manjari text-xl font-bold text-navy"
            lang="ml"
          >
            {t(strings.claimDetail.linkedHeadlinesHeading)}
          </h2>
          {linkedHeadlines.length === 0 ? (
            <p className="font-manjari text-sm text-slate" lang="ml">
              {t(strings.claimDetail.noLinkedHeadlines)}
            </p>
          ) : (
            <div className="space-y-3">
              {linkedHeadlines.map((h) => (
                <HeadlineCard key={h.id} headline={h} />
              ))}
            </div>
          )}
        </section>

        {/* Community notes */}
        <section className="mb-8">
          <h2
            className="mb-4 font-manjari text-xl font-bold text-navy"
            lang="ml"
          >
            {t(strings.claimDetail.communityHeading)}
          </h2>

          {approvedNotes.length === 0 ? (
            <p className="mb-4 font-manjari text-sm text-slate" lang="ml">
              {t(strings.claimDetail.noNotes)}
            </p>
          ) : (
            <div className="mb-4 space-y-4">
              {approvedNotes.map((note) => (
                <div
                  key={note.id}
                  className="rounded-lg border border-border bg-white p-5"
                >
                  <div className="mb-3 flex items-start justify-between">
                    <NoteTypeLabel type={note.note_type} />
                    <span className="font-manjari text-xs text-slate" lang="ml">
                      {formatDate(note.created_at)}
                    </span>
                  </div>
                  <p className="font-noto-serif text-sm leading-relaxed text-navy">
                    {note.note_text}
                  </p>
                  <a
                    href={note.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 font-manjari text-xs text-teal hover:underline"
                  >
                    {note.source_description} <ExternalLink size={11} />
                  </a>
                </div>
              ))}
            </div>
          )}

          <CommunityNoteForm claimId={claim.id} />
        </section>

        {/* Share */}
        <section className="rounded-lg border border-border bg-white p-5">
          <h2
            className="mb-3 font-manjari text-base font-bold text-navy"
            lang="ml"
          >
            {t(strings.share.shareThisClaim)}
          </h2>
          <ShareButtons url={shareUrl} claimText={claim.claim_text} />
        </section>
      </div>
    </div>
  );
}
