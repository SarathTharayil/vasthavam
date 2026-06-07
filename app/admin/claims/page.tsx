import Link from "next/link";
import { createAdminSupabaseClient } from "@/lib/supabase";
import { formatDateShort } from "@/lib/utils";
import type { ClaimStatus } from "@/types";

export const dynamic = "force-dynamic";

const VERDICT_COLORS: Record<ClaimStatus, string> = {
  true: "#1A6B3C", mostly_true: "#0F6B6B", half_true: "#5B7FA6",
  misleading: "#C4862A", false: "#B82B2B", unverifiable: "#6B7280",
  outdated: "#8B5CF6", pending: "#9CA3AF",
};

const ALL_STATUSES: ClaimStatus[] = [
  "pending", "true", "mostly_true", "half_true",
  "misleading", "false", "unverifiable", "outdated",
];

export default async function AdminClaimsPage({
  searchParams,
}: {
  searchParams: { status?: string; page?: string };
}) {
  const supabase = createAdminSupabaseClient();
  const page = parseInt(searchParams.page ?? "1", 10);
  const PAGE_SIZE = 30;
  const from = (page - 1) * PAGE_SIZE;

  let query = supabase
    .from("claims")
    .select("id, claim_text, status, created_at, outlet:outlets(name)", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  if (searchParams.status) {
    query = query.eq("status", searchParams.status as ClaimStatus);
  }

  const { data: claims, count } = await query;
  const total = count ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  function filterUrl(status?: string) {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    return `/admin/claims${p.toString() ? `?${p}` : ""}`;
  }

  return (
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-manjari font-bold text-[28px] tracking-[-0.02em] text-[#1B2A4A] leading-none">
              Claims Management
            </h1>
            <p className="font-manjari text-[14px] text-[#8794AD] mt-2">
              Showing {total} total claims submitted to the system.
            </p>
          </div>
          <Link
            href="/admin/claims/new"
            className="inline-flex items-center gap-2 bg-teal text-white font-manjari font-bold text-[14px] px-5 py-2.5 rounded-[8px] hover:bg-teal-dark hover:shadow-[0_4px_12px_rgba(45,155,140,0.2)] transition-all duration-200"
          >
            <span className="text-[16px] leading-none">+</span> New Claim
          </Link>
        </div>

        {/* Status filter */}
        <div className="flex gap-2 flex-wrap mb-8">
          <Link
            href={filterUrl()}
            className={`font-manjari text-[13px] font-semibold px-4 py-2 rounded-[8px] border transition-colors whitespace-nowrap ${
              !searchParams.status
                ? "bg-navy text-white border-navy shadow-sm"
                : "bg-white text-[#4A5878] border-[#E4E9F0] hover:border-[#8794AD] hover:bg-[#F9FAFB]"
            }`}
          >
            All Claims
          </Link>
          {ALL_STATUSES.map((s) => (
            <Link
              key={s}
              href={filterUrl(s)}
              className={`font-manjari text-[13px] font-semibold px-4 py-2 rounded-[8px] border transition-colors whitespace-nowrap ${
                searchParams.status === s
                  ? "text-white border-transparent shadow-sm"
                  : "bg-white text-[#4A5878] border-[#E4E9F0] hover:border-[#8794AD] hover:bg-[#F9FAFB]"
              }`}
              style={
                searchParams.status === s
                  ? { backgroundColor: VERDICT_COLORS[s], borderColor: VERDICT_COLORS[s] }
                  : undefined
              }
            >
              {s.replace(/_/g, " ")}
            </Link>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-[12px] border border-[#E4E9F0] overflow-hidden shadow-[0_4px_24px_rgba(27,42,74,0.02)]">
          <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#E4E9F0] bg-[#FAFBFC]">
              <th className="font-manjari text-[12px] font-bold uppercase tracking-[0.1em] text-[#8794AD] px-6 py-4">
                Claim Details
              </th>
              <th className="font-manjari text-[12px] font-bold uppercase tracking-[0.1em] text-[#8794AD] px-6 py-4 whitespace-nowrap">
                Outlet
              </th>
              <th className="font-manjari text-[12px] font-bold uppercase tracking-[0.1em] text-[#8794AD] px-6 py-4 whitespace-nowrap">
                Verdict
              </th>
              <th className="font-manjari text-[12px] font-bold uppercase tracking-[0.1em] text-[#8794AD] px-6 py-4 whitespace-nowrap">
                Date
              </th>
              <th className="px-6 py-4" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F2F5]">
            {(claims ?? []).map((c) => (
              <tr key={c.id} className="hover:bg-[#FAFBFC] transition-colors group">
                <td className="px-6 py-4 max-w-[400px]">
                  <p className="font-manjari text-[14px] text-[#1B2A4A] line-clamp-2 leading-[1.5]">
                    {c.claim_text}
                  </p>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="font-manjari text-[13px] font-medium text-[#4A5878] bg-[#F3F5F9] px-2.5 py-1 rounded-md">
                    {(c.outlet as { name?: string } | null)?.name ?? "—"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span
                    className="inline-flex items-center justify-center font-manjari text-[11px] font-bold px-2.5 py-1 rounded-[6px] text-white uppercase tracking-[0.08em] shadow-sm"
                    style={{ background: VERDICT_COLORS[c.status as ClaimStatus] }}
                  >
                    {c.status.replace(/_/g, " ")}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="font-manjari text-[13px] font-medium text-[#8794AD]">
                    {formatDateShort(c.created_at)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <Link
                    href={`/admin/claims/${c.id}/edit`}
                    className="inline-flex items-center font-manjari text-[13px] font-bold text-teal hover:text-teal-dark bg-teal-light/30 hover:bg-teal-light/70 px-3 py-1.5 rounded-[6px] transition-colors"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {(claims ?? []).length === 0 && (
          <div className="px-6 py-14 text-center font-manjari text-[13px] text-[#8794AD]">
            No claims found.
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
                href={`${filterUrl(searchParams.status)}&page=${page - 1}`}
                className="font-manjari text-[12.5px] font-semibold border border-[#D1D9E6] bg-white px-3 py-1.5 rounded-[7px] hover:bg-[#F9FAFB] text-navy"
              >
                ← Prev
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`${filterUrl(searchParams.status)}&page=${page + 1}`}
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
