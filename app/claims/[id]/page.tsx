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
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* ── HEADER BACKGROUND ── */}
      <div className="bg-white border-b border-[#D1D9E6] pt-8 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Breadcrumb */}
          <nav className="mb-6 flex items-center gap-2 font-manjari text-[13px] text-[#8794AD] font-semibold tracking-wide uppercase">
            <Link href="/" className="hover:text-teal transition-colors" lang="ml">
              {t(strings.common.home)}
            </Link>
            <span>/</span>
            <Link href="/claims" className="hover:text-teal transition-colors" lang="ml">
              {t(strings.claimDetail.breadcrumb)}
            </Link>
            <span>/</span>
            <span className="text-navy">#{claim.id.slice(0, 8)}</span>
          </nav>

          {/* Claim header */}
          <div className="max-w-4xl">
            <div className="mb-5 flex items-center gap-4">
              <VerdictBadge status={claim.status} size="lg" />
              {claim.date_of_claim && (
                <span className="font-manjari text-[14px] text-[#8794AD] font-medium" lang="ml">
                  {formatDate(claim.date_of_claim)}
                </span>
              )}
            </div>
            
            <h1 className="font-manjari text-[32px] sm:text-[40px] lg:text-[46px] font-bold leading-[1.1] tracking-[-0.02em] text-[#1B2A4A] mb-6">
              {claim.claim_text}
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              {claim.outlet && <OutletBadge outlet={claim.outlet} />}
              {claim.claim_type && (
                <span className="rounded-full bg-[#F3F5F9] px-3 py-1 font-manjari text-[12px] font-semibold text-[#4A5878] border border-[#D1D9E6]" lang="ml">
                  {t(strings.claimType[claim.claim_type as keyof typeof strings.claimType] ?? { ml: claim.claim_type, en: claim.claim_type })}
                </span>
              )}
              {claim.topic_tags.map((tag) => (
                <span key={tag} className="rounded-full bg-teal-light px-3 py-1 font-manjari text-[12px] font-semibold text-teal">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col lg:flex-row gap-12">
        
        {/* ── LEFT PANE: MAIN CONTENT ── */}
        <div className="flex-1 min-w-0 space-y-10">
          
          {/* Verdict summary */}
          {claim.status !== "pending" && claim.verdict_summary && (
            <section className="bg-white rounded-[12px] border border-[#D1D9E6] p-7 shadow-[0_2px_10px_rgba(27,42,74,0.03)]">
              <h2 className="mb-4 font-manjari text-[20px] font-bold text-navy" lang="ml">
                {t(strings.claimDetail.verdictHeading)}
              </h2>
              <p className="font-manjari text-[18px] leading-[1.6] text-[#4A5878]">
                {claim.verdict_summary}
              </p>
              {claim.verdict_summary_malayalam && (
                <details className="mt-5 group">
                  <summary className="cursor-pointer inline-flex items-center gap-2 font-manjari text-[14px] font-semibold text-teal hover:text-teal-dark transition-colors" lang="ml">
                    {t(strings.claimDetail.readInMalayalam)}
                  </summary>
                  <p className="mt-4 font-manjari text-[18px] leading-[1.6] text-[#4A5878] bg-[#F9FAFB] p-5 rounded-[8px] border border-[#E4E9F0]" lang="ml">
                    {claim.verdict_summary_malayalam}
                  </p>
                </details>
              )}
            </section>
          )}

          {claim.status === "pending" && (
            <section className="rounded-[12px] bg-teal-light/50 border border-teal/20 px-6 py-5">
              <p className="font-manjari text-[15px] font-semibold text-teal" lang="ml">
                {t(strings.claimDetail.pendingNotice)}
              </p>
            </section>
          )}

          {/* Evidence */}
          {evidenceSorted.length > 0 && (
            <section>
              <h2 className="mb-5 font-manjari text-[22px] font-bold text-navy tracking-[-0.01em]" lang="ml">
                {t(strings.claimDetail.evidenceHeading)}
              </h2>
              <div className="space-y-4">
                {evidenceSorted.map((ev, i) => (
                  <div key={i} className="group flex flex-col gap-4 rounded-[10px] border border-[#D1D9E6] bg-white p-5 hover:border-[#8794AD] transition-colors sm:flex-row sm:items-start shadow-[0_2px_10px_rgba(27,42,74,0.03)]">
                    <div className="shrink-0 pt-0.5">
                      <EvidenceLevelBadge level={ev.level} />
                    </div>
                    <div className="flex-1">
                      <p className="font-manjari text-[15px] leading-[1.6] text-[#1B2A4A] mb-3">
                        {ev.description}
                      </p>
                      <a href={ev.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-manjari text-[13px] font-semibold text-teal hover:text-teal-dark bg-teal-light/40 px-3 py-1.5 rounded-[6px] transition-colors">
                        {t(strings.common.viewSource)} <ExternalLink size={13} strokeWidth={2.5} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

        </div>

        {/* ── RIGHT PANE: SIDEBAR ── */}
        <div className="w-full lg:w-[380px] shrink-0 space-y-8">
          
          {/* Share */}
          <section className="rounded-[12px] border border-[#D1D9E6] bg-white p-6 shadow-[0_2px_10px_rgba(27,42,74,0.03)]">
            <h2 className="mb-4 font-manjari text-[14px] font-bold uppercase tracking-[0.05em] text-[#8794AD]" lang="ml">
              {t(strings.share.shareThisClaim)}
            </h2>
            <ShareButtons url={shareUrl} claimText={claim.claim_text} />
          </section>

          {/* Linked headlines */}
          <section>
            <h2 className="mb-4 font-manjari text-[14px] font-bold uppercase tracking-[0.05em] text-[#8794AD]" lang="ml">
              {t(strings.claimDetail.linkedHeadlinesHeading)}
            </h2>
            {linkedHeadlines.length === 0 ? (
              <div className="bg-[#F3F5F9] border border-[#E4E9F0] rounded-[10px] p-5 text-center">
                <p className="font-manjari text-[14px] text-[#8794AD]" lang="ml">
                  {t(strings.claimDetail.noLinkedHeadlines)}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {linkedHeadlines.map((h) => (
                  <HeadlineCard key={h.id} headline={h} />
                ))}
              </div>
            )}
          </section>

          {/* Community notes */}
          <section>
            <h2 className="mb-4 font-manjari text-[14px] font-bold uppercase tracking-[0.05em] text-[#8794AD]" lang="ml">
              {t(strings.claimDetail.communityHeading)}
            </h2>
            
            {approvedNotes.length === 0 ? (
              <div className="bg-[#F3F5F9] border border-[#E4E9F0] rounded-[10px] p-5 text-center mb-5">
                <p className="font-manjari text-[14px] text-[#8794AD]" lang="ml">
                  {t(strings.claimDetail.noNotes)}
                </p>
              </div>
            ) : (
              <div className="mb-5 space-y-4">
                {approvedNotes.map((note) => (
                  <div key={note.id} className="rounded-[10px] border border-[#D1D9E6] bg-white p-5 shadow-[0_2px_10px_rgba(27,42,74,0.03)]">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <NoteTypeLabel type={note.note_type} />
                      <span className="font-manjari text-[12px] font-semibold text-[#8794AD] whitespace-nowrap" lang="ml">
                        {formatDate(note.created_at)}
                      </span>
                    </div>
                    <p className="font-manjari text-[15px] leading-[1.6] text-[#1B2A4A] mb-4">
                      {note.note_text}
                    </p>
                    <a href={note.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-manjari text-[13px] font-semibold text-teal hover:underline">
                      {note.source_description} <ExternalLink size={13} strokeWidth={2.5} />
                    </a>
                  </div>
                ))}
              </div>
            )}
            
            <CommunityNoteForm claimId={claim.id} />
          </section>

        </div>
      </div>
    </div>
  );
}
