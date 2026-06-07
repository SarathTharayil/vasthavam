import Link from "next/link";
import { createAdminSupabaseClient } from "@/lib/supabase";
import { approveNote, rejectNote } from "@/app/actions/admin";
import { formatDateShort } from "@/lib/utils";
import type { NoteStatus } from "@/types";

export const dynamic = "force-dynamic";

const STATUS_TABS: NoteStatus[] = ["pending", "approved", "rejected"];

const NOTE_TYPE_LABELS: Record<string, string> = {
  missing_context: "Missing context",
  correction: "Correction",
  supporting_source: "Supporting source",
  outdated: "Outdated",
};

const STATUS_COLORS: Record<NoteStatus, string> = {
  pending: "bg-[#F7EFE0] text-[#C4862A]",
  approved: "bg-[#E7F1EC] text-[#1A6B3C]",
  rejected: "bg-[#F7E7E7] text-[#B82B2B]",
};

export default async function AdminNotesPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const supabase = createAdminSupabaseClient();
  const activeStatus = (searchParams.status ?? "pending") as NoteStatus;

  const { data: notes } = await supabase
    .from("community_notes")
    .select(
      "id, created_at, note_text, note_type, source_url, source_description, status, moderator_rejection_reason, claim:claims(id, claim_text)"
    )
    .eq("status", activeStatus)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-manjari font-bold text-[28px] tracking-[-0.02em] text-[#1B2A4A] leading-none">
            Community Notes
          </h1>
          <p className="font-manjari text-[14px] text-[#8794AD] mt-2">
            Review and moderate notes submitted by the community.
          </p>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 mb-8">
        {STATUS_TABS.map((s) => (
          <Link
            key={s}
            href={`/admin/notes?status=${s}`}
            className={`font-manjari text-[13px] font-semibold px-4 py-2 rounded-[8px] border transition-colors ${
              activeStatus === s
                ? "bg-navy text-white border-navy shadow-sm"
                : "bg-white text-[#4A5878] border-[#E4E9F0] hover:border-[#8794AD] hover:bg-[#F9FAFB]"
            }`}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </Link>
        ))}
      </div>

      {/* Notes list */}
      {(notes ?? []).length === 0 ? (
        <div className="bg-white rounded-[12px] border border-[#E4E9F0] px-6 py-14 text-center shadow-[0_4px_24px_rgba(27,42,74,0.02)]">
          <p className="font-manjari text-[14px] text-[#8794AD]">
            No {activeStatus} notes found.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {(notes ?? []).map((note) => {
            const claim = note.claim as unknown as { id: string; claim_text: string } | null;
            return (
              <div
                key={note.id}
                className="bg-white rounded-[12px] border border-[#E4E9F0] p-6 shadow-[0_4px_24px_rgba(27,42,74,0.02)] hover:border-[#8794AD] transition-colors group"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span
                      className={`font-manjari text-[11px] font-bold px-2.5 py-1 rounded-[6px] uppercase tracking-[0.08em] shadow-sm ${STATUS_COLORS[note.status as NoteStatus]}`}
                    >
                      {note.status}
                    </span>
                    <span className="font-manjari text-[12px] font-semibold text-[#4A5878] bg-[#F3F5F9] border border-[#E4E9F0] px-2.5 py-1 rounded-[6px]">
                      {NOTE_TYPE_LABELS[note.note_type] ?? note.note_type}
                    </span>
                    <span className="font-manjari text-[12px] text-[#8794AD]">
                      {formatDateShort(note.created_at)}
                    </span>
                  </div>

                  {/* Actions */}
                  {activeStatus === "pending" && (
                    <div className="flex gap-2 flex-shrink-0">
                      <form action={approveNote}>
                        <input type="hidden" name="id" value={note.id} />
                        <button
                          type="submit"
                          className="font-manjari text-[12px] font-semibold text-white bg-[#1A6B3C] hover:bg-[#14572f] px-3 py-1.5 rounded-[6px] transition-colors"
                        >
                          Approve
                        </button>
                      </form>
                      <form action={rejectNote} className="flex gap-1">
                        <input type="hidden" name="id" value={note.id} />
                        <input
                          type="text"
                          name="reason"
                          placeholder="Rejection reason (optional)"
                          className="border border-[#D1D9E6] rounded-[6px] px-2 py-1 font-manjari text-[12px] outline-none focus:border-teal w-44"
                        />
                        <button
                          type="submit"
                          className="font-manjari text-[12px] font-semibold text-white bg-[#B82B2B] hover:bg-[#9a2323] px-3 py-1.5 rounded-[6px] transition-colors"
                        >
                          Reject
                        </button>
                      </form>
                    </div>
                  )}
                </div>

                {/* Claim link */}
                {claim && (
                  <div className="mb-4 px-4 py-3 bg-[#F3F5F9] rounded-[8px] border border-[#E4E9F0]">
                    <p className="font-manjari text-[11px] font-bold uppercase tracking-[0.1em] text-[#8794AD] mb-1">
                      On claim
                    </p>
                    <Link
                      href={`/admin/claims/${claim.id}/edit`}
                      className="font-manjari text-[13px] font-semibold text-[#1B2A4A] hover:text-teal transition-colors line-clamp-1"
                    >
                      {claim.claim_text}
                    </Link>
                  </div>
                )}

                {/* Note text */}
                <p className="font-manjari text-[14px] text-[#1B2A4A] leading-[1.6] mb-4">
                  {note.note_text}
                </p>

                {/* Source */}
                {note.source_url && (
                  <div className="flex items-start gap-2 mb-4">
                    <span className="font-manjari text-[12px] font-bold text-[#8794AD] flex-shrink-0 mt-0.5 uppercase tracking-[0.05em]">
                      Source:
                    </span>
                    <div className="min-w-0">
                      <a
                        href={note.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-manjari text-[13px] font-semibold text-teal hover:underline break-all"
                      >
                        {note.source_url}
                      </a>
                      {note.source_description && (
                        <p className="font-manjari text-[13px] text-[#4A5878] mt-1 leading-[1.5]">
                          {note.source_description}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Rejection reason */}
                {note.moderator_rejection_reason && (
                  <div className="mt-4 px-4 py-3 bg-[#FEF2F2] rounded-[8px] border border-[#FCA5A5]">
                    <p className="font-manjari text-[13px] text-[#B82B2B]">
                      <span className="font-bold uppercase tracking-[0.05em] text-[11px] block mb-1">Rejection reason</span>
                      {note.moderator_rejection_reason}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
