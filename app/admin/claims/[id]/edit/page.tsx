import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminSupabaseClient } from "@/lib/supabase";
import { ClaimForm } from "@/components/admin/claim-form";
import type { Claim } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminEditClaimPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createAdminSupabaseClient();

  const [{ data: claim }, { data: outlets }] = await Promise.all([
    supabase
      .from("claims")
      .select("*, headline_claims(headline_id, headline:headlines(id, headline_text))")
      .eq("id", params.id)
      .single(),
    supabase.from("outlets").select("id, name").order("name"),
  ]);

  if (!claim) notFound();

  const linkedHeadlines = (claim.headline_claims ?? []).map(
    (hc: { headline: { id: string; headline_text: string } }) => hc.headline
  );

  return (
    <div className="p-7 max-w-[760px]">
      <Link
        href="/admin/claims"
        className="inline-flex items-center gap-1.5 font-manjari text-[12.5px] text-[#8794AD] hover:text-navy mb-5 transition-colors"
      >
        ← All claims
      </Link>

      <div className="flex items-start justify-between gap-4 mb-5">
        <h1 className="font-manjari font-bold text-[24px] text-navy">
          Edit claim
        </h1>
        <Link
          href={`/claims/${claim.id}`}
          target="_blank"
          className="flex-shrink-0 font-manjari text-[12.5px] text-teal border border-teal rounded-[7px] px-3 py-1.5 hover:bg-[#E6F4F4] transition-colors"
        >
          View public ↗
        </Link>
      </div>

      {linkedHeadlines.length > 0 && (
        <div className="mb-5 border border-[#D1D9E6] bg-white rounded-[8px] px-4 py-3">
          <p className="font-manjari text-[11px] font-bold uppercase tracking-[0.08em] text-[#8794AD] mb-2">
            Linked headlines
          </p>
          <ul className="space-y-1">
            {linkedHeadlines.map((h: { id: string; headline_text: string }) => (
              <li key={h.id}>
                <Link
                  href={`/admin/headlines/${h.id}`}
                  className="font-manjari text-[12.5px] text-teal hover:underline line-clamp-1"
                >
                  {h.headline_text}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ClaimForm outlets={outlets ?? []} claim={claim as unknown as Claim} />
    </div>
  );
}
