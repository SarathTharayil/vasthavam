import { ImageResponse } from "@vercel/og";
import { NextRequest } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase";
import { type ClaimStatus } from "@/types";

const verdictColors: Record<ClaimStatus, string> = {
  true: "#1A6B3C",
  mostly_true: "#0F6B6B",
  half_true: "#5B7FA6",
  misleading: "#C4862A",
  false: "#B82B2B",
  unverifiable: "#6B7280",
  outdated: "#8B5CF6",
  pending: "#9CA3AF",
};

const verdictLabels: Record<ClaimStatus, string> = {
  true: "സത്യം",
  mostly_true: "മിക്കവാറും സത്യം",
  half_true: "അർദ്ധ സത്യം",
  misleading: "തെറ്റിദ്ധരിപ്പിക്കൽ",
  false: "തെറ്റ്",
  unverifiable: "പരിശോധിക്കാനാകില്ല",
  outdated: "കാലഹരണം",
  pending: "പരിശോധനയിൽ",
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const claimId = searchParams.get("claim_id");

  let claimText = "Vasthavam — Kerala Fact Check";
  let status: ClaimStatus = "pending";

  if (claimId) {
    try {
      const admin = createAdminSupabaseClient();
      const { data } = await admin
        .from("claims")
        .select("claim_text, status")
        .eq("id", claimId)
        .single();

      if (data) {
        claimText = (data.claim_text as string).slice(0, 120);
        status = data.status as ClaimStatus;
      }
    } catch {
      // use defaults
    }
  }

  const verdictColor = verdictColors[status] ?? "#9CA3AF";
  const verdictLabel = verdictLabels[status] ?? status;
  const textColor = status === "pending" ? "#1B2A4A" : "#ffffff";

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "1200px",
          height: "630px",
          backgroundColor: "#1B2A4A",
          padding: "60px",
          fontFamily: "serif",
        }}
      >
        {/* Top: Vasthavam wordmark */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginBottom: "40px",
          }}
        >
          <span
            style={{
              color: "#ffffff",
              fontSize: "28px",
              fontWeight: "700",
              letterSpacing: "-0.5px",
            }}
          >
            Vasthavam
          </span>
          <span
            style={{
              color: "#0F6B6B",
              fontSize: "14px",
              marginLeft: "12px",
              marginTop: "4px",
            }}
          >
            — വസ്തവം
          </span>
        </div>

        {/* Verdict badge */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-start",
            marginBottom: "28px",
          }}
        >
          <div
            style={{
              backgroundColor: verdictColor,
              color: textColor,
              borderRadius: "9999px",
              padding: "8px 24px",
              fontSize: "18px",
              fontWeight: "700",
              textTransform: "uppercase",
              letterSpacing: "2px",
            }}
          >
            {verdictLabel}
          </div>
        </div>

        {/* Claim text */}
        <div
          style={{
            color: "#ffffff",
            fontSize: "36px",
            fontWeight: "700",
            lineHeight: 1.35,
            flex: 1,
            overflow: "hidden",
          }}
        >
          {claimText}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.15)",
            paddingTop: "20px",
            marginTop: "20px",
          }}
        >
          <span
            style={{
              color: "#0F6B6B",
              fontSize: "18px",
              fontWeight: "600",
            }}
          >
            vasthavam.in
          </span>
          <span
            style={{
              color: "rgba(255,255,255,0.4)",
              fontSize: "14px",
              marginLeft: "16px",
            }}
          >
            Kerala Media Accountability
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
