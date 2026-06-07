import Link from "next/link";
import { createAdminSupabaseClient } from "@/lib/supabase";
import { formatDateShort } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS_COLORS: Record<string, string> = {
  live: "bg-[#E7F1EC] text-[#1A6B3C]",
  deleted: "bg-[#F7E7E7] text-[#B82B2B]",
  edited: "bg-[#F7EFE0] text-[#C4862A]",
  unknown: "bg-[#EDEFF3] text-[#6B7280]",
};

export default async function AdminHeadlinesPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const supabase = createAdminSupabaseClient();
  const page = parseInt(searchParams.page ?? "1", 10);
  const PAGE_SIZE = 30;
  const from = (page - 1) * PAGE_SIZE;

  const { data: headlines, count } = await supabase
    .from("headlines")
    .select(
      "id, headline_text, created_at, url_status, is_published, outlet:outlets(name), headline_claims(claim_id)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  const total = count ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
      <div className="p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-manjari font-bold text-[28px] tracking-[-0.02em] text-[#1B2A4A] leading-none">
              Headlines Management
            </h1>
            <p className="font-manjari text-[14px] text-[#8794AD] mt-2">
              Reviewing {total} total headline submissions.
            </p>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-[12px] border border-[#E4E9F0] overflow-hidden shadow-[0_4px_24px_rgba(27,42,74,0.02)]">
          <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#E4E9F0] bg-[#FAFBFC]">
              <th className="font-manjari text-[12px] font-bold uppercase tracking-[0.1em] text-[#8794AD] px-6 py-4">
                Headline
              </th>
              <th className="font-manjari text-[12px] font-bold uppercase tracking-[0.1em] text-[#8794AD] px-6 py-4 whitespace-nowrap">
                Outlet
              </th>
              <th className="font-manjari text-[12px] font-bold uppercase tracking-[0.1em] text-[#8794AD] px-6 py-4 whitespace-nowrap">
                Status
              </th>
              <th className="font-manjari text-[12px] font-bold uppercase tracking-[0.1em] text-[#8794AD] px-6 py-4 whitespace-nowrap">
                Link State
              </th>
              <th className="font-manjari text-[12px] font-bold uppercase tracking-[0.1em] text-[#8794AD] px-6 py-4 whitespace-nowrap text-center">
                Claims
              </th>
              <th className="font-manjari text-[12px] font-bold uppercase tracking-[0.1em] text-[#8794AD] px-6 py-4 whitespace-nowrap">
                Date
              </th>
              <th className="px-6 py-4" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F2F5]">
            {(headlines ?? []).map((h) => {
              const claimCount = Array.isArray(h.headline_claims)
                ? h.headline_claims.length
                : 0;
              return (
                <tr key={h.id} className="hover:bg-[#FAFBFC] transition-colors group">
                  <td className="px-6 py-4 max-w-[380px]">
                    <p className="font-manjari text-[14px] text-[#1B2A4A] line-clamp-2 leading-[1.5]">
                      {h.headline_text}
                    </p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-manjari text-[13px] font-medium text-[#4A5878] bg-[#F3F5F9] px-2.5 py-1 rounded-md">
                      {(h.outlet as { name?: string } | null)?.name ?? "—"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex font-manjari text-[11px] font-bold px-2.5 py-1 rounded-[6px] uppercase tracking-[0.08em] ${
                        h.is_published
                          ? "bg-[#E7F1EC] text-[#1A6B3C] border border-[#1A6B3C]/10"
                          : "bg-[#F3F5F9] text-[#8794AD] border border-[#D1D9E6]"
                      }`}
                    >
                      {h.is_published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex font-manjari text-[11px] font-bold px-2.5 py-1 rounded-[6px] uppercase tracking-[0.08em] border border-black/5 ${
                        STATUS_COLORS[h.url_status] ?? STATUS_COLORS.unknown
                      }`}
                    >
                      {h.url_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-manjari text-[13px] font-bold ${
                        claimCount > 0 ? "bg-teal-light text-teal" : "bg-[#F3F5F9] text-[#8794AD]"
                      }`}
                    >
                      {claimCount}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-manjari text-[13px] font-medium text-[#8794AD]">
                      {formatDateShort(h.created_at)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/admin/headlines/${h.id}`}
                      className="inline-flex items-center font-manjari text-[13px] font-bold text-teal hover:text-teal-dark bg-teal-light/30 hover:bg-teal-light/70 px-3 py-1.5 rounded-[6px] transition-colors whitespace-nowrap"
                    >
                      Review
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {(headlines ?? []).length === 0 && (
          <div className="px-6 py-14 text-center font-manjari text-[13px] text-[#8794AD]">
            No headlines yet.
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-5">
          <span className="font-manjari text-[12.5px] text-[#8794AD]">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`/admin/headlines?page=${page - 1}`}
                className="font-manjari text-[12.5px] font-semibold border border-[#D1D9E6] bg-white px-3 py-1.5 rounded-[7px] hover:bg-[#F9FAFB] text-navy"
              >
                ← Prev
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`/admin/headlines?page=${page + 1}`}
                className="font-manjari text-[12.5px] font-semibold border border-[#D1D9E6] bg-white px-3 py-1.5 rounded-[7px] hover:bg-[#F9FAFB] text-navy"
              >
                Next →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
