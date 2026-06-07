import Link from "next/link";
import { createAdminSupabaseClient } from "@/lib/supabase";
import { ClaimForm } from "@/components/admin/claim-form";

export const dynamic = "force-dynamic";

export default async function AdminNewClaimPage({
  searchParams,
}: {
  searchParams: { headline_id?: string };
}) {
  const supabase = createAdminSupabaseClient();

  const [{ data: outlets }, headlineData] = await Promise.all([
    supabase.from("outlets").select("id, name").order("name"),
    searchParams.headline_id
      ? supabase
          .from("headlines")
          .select("id, headline_text")
          .eq("id", searchParams.headline_id)
          .single()
      : Promise.resolve({ data: null }),
  ]);

  const headline = headlineData.data;

  return (
    <div className="p-7 max-w-[760px]">
      <Link
        href={headline ? `/admin/headlines/${headline.id}` : "/admin/claims"}
        className="inline-flex items-center gap-1.5 font-manjari text-[12.5px] text-[#8794AD] hover:text-navy mb-5 transition-colors"
      >
        ← {headline ? "Back to headline" : "All claims"}
      </Link>

      <h1 className="font-manjari font-bold text-[24px] text-navy mb-1">
        New claim
      </h1>

      {headline && (
        <div className="mb-5 border border-[#D1D9E6] bg-white rounded-[8px] px-4 py-3">
          <p className="font-manjari text-[11px] font-bold uppercase tracking-[0.08em] text-[#8794AD] mb-1">
            From headline
          </p>
          <p className="font-manjari text-[13px] text-navy leading-snug line-clamp-2">
            {headline.headline_text}
          </p>
        </div>
      )}

      <ClaimForm
        outlets={outlets ?? []}
        headlineId={headline?.id}
      />
    </div>
  );
}
