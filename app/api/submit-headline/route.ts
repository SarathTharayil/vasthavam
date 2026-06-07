import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase";

// In-memory rate limit: 5 submissions per IP per hour
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 3600_000 });
    return true;
  }
  if (entry.count >= 5) return false;
  entry.count++;
  return true;
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]*>/g, "").trim();
}

async function archiveUrl(sourceUrl: string, headlineId: string) {
  const admin = createAdminSupabaseClient();
  let archiveUrl: string | null = null;
  let waybackUrl: string | null = null;

  // archive.ph
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    const res = await fetch("https://archive.ph/submit/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `url=${encodeURIComponent(sourceUrl)}`,
      redirect: "follow",
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok || res.redirected) {
      archiveUrl = res.url ?? null;
    }
  } catch {
    console.log("[archive.ph] failed for", sourceUrl);
  }

  // Wayback Machine
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);
    const res = await fetch(
      `https://timetravel.mementoweb.org/api/json/${encodeURIComponent(sourceUrl)}`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);
    if (res.ok) {
      const data = (await res.json()) as {
        closest?: { uri?: string[] };
      };
      waybackUrl = data?.closest?.uri?.[0] ?? null;
    }
  } catch {
    console.log("[wayback] failed for", sourceUrl);
  }

  if (archiveUrl || waybackUrl) {
    await admin
      .from("headlines")
      .update({
        ...(archiveUrl ? { archive_url: archiveUrl } : {}),
        ...(waybackUrl ? { wayback_url: waybackUrl } : {}),
      })
      .eq("id", headlineId);
  }
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { success: false, error: "Rate limit exceeded. Try again later." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request body." },
      { status: 400 }
    );
  }

  const headlineText =
    typeof body.headline_text === "string"
      ? stripHtml(body.headline_text).slice(0, 500)
      : "";
  const imageUrl =
    typeof body.image_url === "string" ? body.image_url.trim() : "";
  const outletId =
    typeof body.outlet_id === "string" ? body.outlet_id.trim() : null;
  const sourceUrl =
    typeof body.source_url === "string" ? body.source_url.trim() : null;
  const approximateDate =
    typeof body.approximate_date === "string"
      ? body.approximate_date.trim()
      : null;
  const moderatorNotes =
    typeof body.moderator_notes === "string"
      ? stripHtml(body.moderator_notes).slice(0, 300)
      : null;

  if (!headlineText || !imageUrl) {
    return NextResponse.json(
      { success: false, error: "Missing required fields." },
      { status: 400 }
    );
  }

  if (sourceUrl) {
    try {
      new URL(sourceUrl);
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid source URL." },
        { status: 400 }
      );
    }
  }

  const admin = createAdminSupabaseClient();

  const { data, error } = await admin
    .from("headlines")
    .insert({
      headline_text: headlineText,
      image_url: imageUrl,
      outlet_id: outletId || null,
      source_url: sourceUrl || null,
      approximate_date: approximateDate || null,
      moderator_notes: moderatorNotes || null,
      submitted_by_ip: ip,
      url_status: "unknown",
      is_published: false,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("[submit-headline] DB error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save headline. Please try again." },
      { status: 500 }
    );
  }

  const headlineId = (data as { id: string }).id;

  // Fire-and-forget archiving
  if (sourceUrl) {
    void archiveUrl(sourceUrl, headlineId);
  }

  return NextResponse.json({ success: true, headline_id: headlineId });
}
