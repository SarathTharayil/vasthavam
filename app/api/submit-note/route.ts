import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase";

const validNoteTypes = [
  "missing_context",
  "correction",
  "supporting_source",
  "outdated",
] as const;

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request body." },
      { status: 400 }
    );
  }

  const claimId =
    typeof body.claim_id === "string" ? body.claim_id.trim() : "";
  const noteText =
    typeof body.note_text === "string" ? body.note_text.trim().slice(0, 500) : "";
  const noteType =
    typeof body.note_type === "string" ? body.note_type.trim() : "";
  const sourceUrl =
    typeof body.source_url === "string" ? body.source_url.trim() : "";
  const sourceDescription =
    typeof body.source_description === "string"
      ? body.source_description.trim().slice(0, 200)
      : "";

  if (!claimId || !noteText || !noteType || !sourceUrl || !sourceDescription) {
    return NextResponse.json(
      { success: false, error: "All fields are required." },
      { status: 400 }
    );
  }

  if (!validNoteTypes.includes(noteType as (typeof validNoteTypes)[number])) {
    return NextResponse.json(
      { success: false, error: "Invalid note type." },
      { status: 400 }
    );
  }

  try {
    new URL(sourceUrl);
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid source URL." },
      { status: 400 }
    );
  }

  const admin = createAdminSupabaseClient();

  // Verify claim exists
  const { data: claim } = await admin
    .from("claims")
    .select("id")
    .eq("id", claimId)
    .single();

  if (!claim) {
    return NextResponse.json(
      { success: false, error: "Claim not found." },
      { status: 404 }
    );
  }

  const { data, error } = await admin
    .from("community_notes")
    .insert({
      claim_id: claimId,
      note_text: noteText,
      note_type: noteType,
      source_url: sourceUrl,
      source_description: sourceDescription,
      submitted_by_ip: ip,
      status: "pending",
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("[submit-note] DB error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save note. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    note_id: (data as { id: string }).id,
  });
}
