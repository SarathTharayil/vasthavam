"use server";

import { createAdminSupabaseClient } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ClaimStatus, ClaimType, UrlStatus } from "@/types";

// ── HEADLINES ──────────────────────────────────────────────

export async function publishHeadline(formData: FormData) {
  const id = formData.get("id") as string;
  const supabase = createAdminSupabaseClient();
  await supabase.from("headlines").update({ is_published: true }).eq("id", id);
  revalidatePath(`/admin/headlines/${id}`);
  revalidatePath("/admin/headlines");
  revalidatePath("/headlines");
}

export async function unpublishHeadline(formData: FormData) {
  const id = formData.get("id") as string;
  const supabase = createAdminSupabaseClient();
  await supabase.from("headlines").update({ is_published: false }).eq("id", id);
  revalidatePath(`/admin/headlines/${id}`);
  revalidatePath("/admin/headlines");
  revalidatePath("/headlines");
}

export async function updateHeadlineStatus(formData: FormData) {
  const id = formData.get("id") as string;
  const url_status = formData.get("url_status") as UrlStatus;
  const moderator_notes = formData.get("moderator_notes") as string;

  const supabase = createAdminSupabaseClient();
  await supabase
    .from("headlines")
    .update({ url_status, moderator_notes: moderator_notes || null })
    .eq("id", id);

  revalidatePath(`/admin/headlines/${id}`);
  revalidatePath("/admin/headlines");
}

// ── CLAIM–HEADLINE LINKS ───────────────────────────────────

export async function linkHeadlineToClaim(formData: FormData) {
  const headline_id = formData.get("headline_id") as string;
  const claim_id = formData.get("claim_id") as string;

  const supabase = createAdminSupabaseClient();
  await supabase
    .from("headline_claims")
    .upsert({ headline_id, claim_id }, { onConflict: "headline_id,claim_id" });

  revalidatePath(`/admin/headlines/${headline_id}`);
}

export async function unlinkHeadlineClaim(formData: FormData) {
  const headline_id = formData.get("headline_id") as string;
  const claim_id = formData.get("claim_id") as string;

  const supabase = createAdminSupabaseClient();
  await supabase
    .from("headline_claims")
    .delete()
    .eq("headline_id", headline_id)
    .eq("claim_id", claim_id);

  revalidatePath(`/admin/headlines/${headline_id}`);
}

// ── CLAIMS ─────────────────────────────────────────────────

export async function createClaim(formData: FormData) {
  const supabase = createAdminSupabaseClient();

  const evidenceRaw = formData.get("evidence_json") as string;
  let evidence = [];
  try {
    evidence = evidenceRaw ? JSON.parse(evidenceRaw) : [];
  } catch {}

  const tagsRaw = (formData.get("topic_tags") as string) ?? "";
  const topic_tags = tagsRaw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const { data, error } = await supabase
    .from("claims")
    .insert({
      claim_text: formData.get("claim_text") as string,
      claim_text_malayalam: (formData.get("claim_text_malayalam") as string) || null,
      claim_type: (formData.get("claim_type") as ClaimType) || null,
      status: (formData.get("status") as ClaimStatus) || "pending",
      outlet_id: (formData.get("outlet_id") as string) || null,
      date_of_claim: (formData.get("date_of_claim") as string) || null,
      verdict_summary: (formData.get("verdict_summary") as string) || null,
      verdict_summary_malayalam:
        (formData.get("verdict_summary_malayalam") as string) || null,
      verdict_issued_at:
        formData.get("status") !== "pending" ? new Date().toISOString() : null,
      topic_tags,
      evidence,
      is_featured: formData.get("is_featured") === "on",
      sources_spreading: [],
    })
    .select("id")
    .single();

  if (error || !data) return;

  // If came from a headline, link it
  const headline_id = formData.get("headline_id") as string;
  if (headline_id) {
    await supabase
      .from("headline_claims")
      .upsert(
        { headline_id, claim_id: data.id },
        { onConflict: "headline_id,claim_id" }
      );
    revalidatePath(`/admin/headlines/${headline_id}`);
    redirect(`/admin/headlines/${headline_id}`);
  }

  revalidatePath("/admin/claims");
  redirect(`/admin/claims/${data.id}/edit`);
}

export async function updateClaim(formData: FormData) {
  const id = formData.get("id") as string;
  const supabase = createAdminSupabaseClient();

  const evidenceRaw = formData.get("evidence_json") as string;
  let evidence = [];
  try {
    evidence = evidenceRaw ? JSON.parse(evidenceRaw) : [];
  } catch {}

  const tagsRaw = (formData.get("topic_tags") as string) ?? "";
  const topic_tags = tagsRaw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const status = formData.get("status") as ClaimStatus;

  await supabase
    .from("claims")
    .update({
      claim_text: formData.get("claim_text") as string,
      claim_text_malayalam:
        (formData.get("claim_text_malayalam") as string) || null,
      claim_type: (formData.get("claim_type") as ClaimType) || null,
      status,
      outlet_id: (formData.get("outlet_id") as string) || null,
      date_of_claim: (formData.get("date_of_claim") as string) || null,
      verdict_summary: (formData.get("verdict_summary") as string) || null,
      verdict_summary_malayalam:
        (formData.get("verdict_summary_malayalam") as string) || null,
      verdict_issued_at:
        status !== "pending" ? new Date().toISOString() : null,
      topic_tags,
      evidence,
      is_featured: formData.get("is_featured") === "on",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  revalidatePath(`/admin/claims/${id}/edit`);
  revalidatePath("/admin/claims");
  revalidatePath(`/claims/${id}`);
}

// ── COMMUNITY NOTES ────────────────────────────────────────

export async function approveNote(formData: FormData) {
  const id = formData.get("id") as string;
  const supabase = createAdminSupabaseClient();
  await supabase
    .from("community_notes")
    .update({ status: "approved" })
    .eq("id", id);
  revalidatePath("/admin/notes");
}

export async function rejectNote(formData: FormData) {
  const id = formData.get("id") as string;
  const reason = formData.get("reason") as string;
  const supabase = createAdminSupabaseClient();
  await supabase
    .from("community_notes")
    .update({ status: "rejected", moderator_rejection_reason: reason || null })
    .eq("id", id);
  revalidatePath("/admin/notes");
}
