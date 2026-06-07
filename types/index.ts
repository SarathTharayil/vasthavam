export type OutletType = "tv" | "print" | "online" | "youtube" | "social";

export type UrlStatus = "live" | "deleted" | "edited" | "unknown";

export type ClaimStatus =
  | "pending"
  | "true"
  | "mostly_true"
  | "half_true"
  | "misleading"
  | "false"
  | "unverifiable"
  | "outdated";

export type ClaimType =
  | "statistic"
  | "policy"
  | "event"
  | "allegation"
  | "promise";

export type NoteType =
  | "missing_context"
  | "correction"
  | "supporting_source"
  | "outdated";

export type NoteStatus = "pending" | "approved" | "rejected";

export interface Outlet {
  id: string;
  created_at: string;
  name: string;
  name_malayalam: string | null;
  slug: string;
  outlet_type: OutletType;
  ownership: string | null;
  ownership_source_url: string | null;
  political_connections: string | null;
  political_connections_source_url: string | null;
  founded_year: number | null;
  editorial_policy_url: string | null;
  logo_url: string | null;
  website_url: string | null;
  is_active: boolean;
}

export interface Evidence {
  url: string;
  description: string;
  level: 1 | 2 | 3 | 4 | 5;
  added_at: string;
}

export interface Headline {
  id: string;
  created_at: string;
  outlet_id: string | null;
  headline_text: string;
  image_url: string;
  source_url: string | null;
  archive_url: string | null;
  wayback_url: string | null;
  approximate_date: string | null;
  url_status: UrlStatus;
  deletion_detected_at: string | null;
  correction_issued: boolean;
  moderator_notes: string | null;
  outlet?: Outlet;
}

export interface Claim {
  id: string;
  created_at: string;
  updated_at: string;
  claim_text: string;
  claim_text_malayalam: string | null;
  claim_type: ClaimType | null;
  status: ClaimStatus;
  topic_tags: string[];
  date_of_claim: string | null;
  verdict_summary: string | null;
  verdict_summary_malayalam: string | null;
  verdict_issued_at: string | null;
  evidence: Evidence[];
  sources_spreading: string[];
  outlet_id: string | null;
  is_featured: boolean;
  outlet?: Outlet;
  headlines?: Headline[];
  community_notes?: CommunityNote[];
  _count?: { community_notes: number };
}

export interface CommunityNote {
  id: string;
  created_at: string;
  claim_id: string;
  note_text: string;
  note_type: NoteType;
  source_url: string;
  source_description: string;
  status: NoteStatus;
}
