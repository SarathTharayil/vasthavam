import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminSupabaseClient } from "@/lib/supabase";
import {
  updateHeadlineStatus,
  linkHeadlineToClaim,
  unlinkHeadlineClaim,
  publishHeadline,
  unpublishHeadline,
} from "@/app/actions/admin";
import type { Claim, UrlStatus } from "@/types";

export const dynamic = "force-dynamic";

const URL_STATUS_OPTIONS: UrlStatus[] = ["unknown", "live", "deleted", "edited"];

export default async function AdminHeadlineDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createAdminSupabaseClient();

  const [{ data: headline }, { data: allClaims }] = await Promise.all([
    supabase
      .from("headlines")
      .select("*, outlet:outlets(id, name), headline_claims(claim_id, claim:claims(id, claim_text, status))")
      .eq("id", params.id)
      .single(),
    supabase
      .from("claims")
      .select("id, claim_text, status")
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  if (!headline) notFound();

  const linkedClaimIds = new Set(
    (headline.headline_claims ?? []).map(
      (hc: { claim_id: string }) => hc.claim_id
    )
  );
  const linkedClaims = (headline.headline_claims ?? []).map(
    (hc: { claim: Claim }) => hc.claim
  );
  const unlinkClaims = (allClaims ?? []).filter((c) => !linkedClaimIds.has(c.id));

  const VERDICT_COLORS: Record<string, string> = {
    true: "#1A6B3C", mostly_true: "#0F6B6B", half_true: "#5B7FA6",
    misleading: "#C4862A", false: "#B82B2B", unverifiable: "#6B7280",
    outdated: "#8B5CF6", pending: "#9CA3AF",
  };

  return (
    <div className="p-7 max-w-[900px]">
      {/* Back */}
      <div className="flex items-center justify-between mb-5">
        <Link
          href="/admin/headlines"
          className="inline-flex items-center gap-1.5 font-manjari text-[12.5px] text-[#8794AD] hover:text-navy transition-colors"
        >
          ← All headlines
        </Link>

        {/* Publish / Unpublish */}
        {headline.is_published ? (
          <form action={unpublishHeadline} className="flex items-center gap-3">
            <input type="hidden" name="id" value={headline.id} />
            <span className="font-manjari text-[12px] font-semibold text-[#1A6B3C] bg-[#E7F1EC] px-2.5 py-1 rounded-[5px]">
              ✓ Published
            </span>
            <button
              type="submit"
              className="font-manjari text-[12px] font-semibold text-[#B82B2B] border border-[#FCA5A5] rounded-[7px] px-3 py-1.5 hover:bg-[#FEF2F2] transition-colors"
            >
              Unpublish
            </button>
          </form>
        ) : (
          <form action={publishHeadline} className="flex items-center gap-3">
            <input type="hidden" name="id" value={headline.id} />
            <span className="font-manjari text-[12px] font-semibold text-[#8794AD] bg-[#F0F2F5] px-2.5 py-1 rounded-[5px]">
              Draft
            </span>
            <button
              type="submit"
              className="font-manjari text-[12px] font-semibold text-white bg-teal hover:bg-teal-dark rounded-[7px] px-4 py-1.5 transition-colors"
            >
              Publish →
            </button>
          </form>
        )}
      </div>

      {/* Headline text + image */}
      <div className="bg-white rounded-[10px] border border-[#D1D9E6] p-6 mb-5">
        <div className="flex gap-5">
          {headline.image_url && (
            <a href={headline.image_url} target="_blank" rel="noopener noreferrer" className="flex-shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={headline.image_url}
                alt="Headline screenshot"
                className="w-36 h-24 object-cover rounded-[7px] border border-[#D1D9E6] hover:opacity-90 transition-opacity"
              />
            </a>
          )}
          <div className="min-w-0">
            <p className="font-manjari font-semibold text-[15px] text-navy leading-snug mb-2">
              {headline.headline_text}
            </p>
            <p className="font-manjari text-[12px] text-[#8794AD]">
              {(headline.outlet as { name?: string } | null)?.name ?? "Unknown outlet"}
              {headline.approximate_date && ` · ${headline.approximate_date}`}
            </p>
            {headline.source_url && (
              <a
                href={headline.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-manjari text-[12px] text-teal hover:underline block mt-1 truncate max-w-[400px]"
              >
                {headline.source_url}
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* URL Status + Moderator Notes */}
        <div className="bg-white rounded-[10px] border border-[#D1D9E6] p-5">
          <h2 className="font-manjari font-bold text-[13.5px] text-navy mb-4 uppercase tracking-[0.06em]">
            Status & Notes
          </h2>
          <form action={updateHeadlineStatus} className="space-y-3">
            <input type="hidden" name="id" value={headline.id} />

            <div>
              <label className="block font-manjari text-[11.5px] font-semibold text-[#4A5878] mb-1">
                URL Status
              </label>
              <select
                name="url_status"
                defaultValue={headline.url_status}
                className="w-full border border-[#D1D9E6] rounded-[7px] px-3 py-2 font-manjari text-[13px] text-navy outline-none focus:border-teal"
              >
                {URL_STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-manjari text-[11.5px] font-semibold text-[#4A5878] mb-1">
                Moderator notes
              </label>
              <textarea
                name="moderator_notes"
                defaultValue={headline.moderator_notes ?? ""}
                rows={3}
                className="w-full border border-[#D1D9E6] rounded-[7px] px-3 py-2 font-manjari text-[13px] text-navy outline-none focus:border-teal resize-none"
                placeholder="Internal notes…"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-navy text-white font-manjari font-semibold text-[13px] py-2 rounded-[7px] hover:bg-navy-90 transition-colors"
            >
              Save
            </button>
          </form>
        </div>

        {/* Linked Claims */}
        <div className="bg-white rounded-[10px] border border-[#D1D9E6] p-5">
          <h2 className="font-manjari font-bold text-[13.5px] text-navy mb-4 uppercase tracking-[0.06em]">
            Linked claims ({linkedClaims.length})
          </h2>

          {linkedClaims.length > 0 && (
            <ul className="space-y-2 mb-4">
              {linkedClaims.map((c: Claim) => (
                <li
                  key={c.id}
                  className="flex items-start gap-2 border border-[#D1D9E6] rounded-[7px] p-2.5"
                >
                  <span
                    className="flex-shrink-0 w-2 h-2 rounded-[2px] mt-1"
                    style={{ background: VERDICT_COLORS[c.status] }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-manjari text-[12.5px] text-navy line-clamp-2 leading-snug">
                      {c.claim_text}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Link
                        href={`/admin/claims/${c.id}/edit`}
                        className="font-manjari text-[11px] text-teal hover:underline"
                      >
                        Edit claim
                      </Link>
                      <form action={unlinkHeadlineClaim} className="inline">
                        <input type="hidden" name="headline_id" value={headline.id} />
                        <input type="hidden" name="claim_id" value={c.id} />
                        <button
                          type="submit"
                          className="font-manjari text-[11px] text-[#B82B2B] hover:underline"
                        >
                          Unlink
                        </button>
                      </form>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Create new claim */}
          <Link
            href={`/admin/claims/new?headline_id=${headline.id}`}
            className="w-full flex items-center justify-center gap-2 border border-teal text-teal font-manjari font-semibold text-[12.5px] py-2 rounded-[7px] hover:bg-[#E6F4F4] transition-colors mb-3"
          >
            + Create new claim
          </Link>

          {/* Link existing claim */}
          {unlinkClaims.length > 0 && (
            <form action={linkHeadlineToClaim} className="flex gap-2">
              <input type="hidden" name="headline_id" value={headline.id} />
              <select
                name="claim_id"
                className="flex-1 border border-[#D1D9E6] rounded-[7px] px-2.5 py-2 font-manjari text-[12.5px] text-navy outline-none focus:border-teal"
              >
                {unlinkClaims.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.claim_text.slice(0, 60)}…
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="flex-shrink-0 bg-[#F0F2F5] border border-[#D1D9E6] text-navy font-manjari font-semibold text-[12.5px] px-3 py-2 rounded-[7px] hover:bg-[#E4E9F0] transition-colors whitespace-nowrap"
              >
                Link
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
