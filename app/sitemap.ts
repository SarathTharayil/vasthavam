import { MetadataRoute } from "next";
import { createAdminSupabaseClient } from "@/lib/supabase";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vasthavam.in";
  const supabase = createAdminSupabaseClient();

  const [{ data: claims }, { data: headlines }, { data: outlets }] =
    await Promise.all([
      supabase
        .from("claims")
        .select("id, updated_at")
        .neq("status", "pending")
        .order("updated_at", { ascending: false })
        .limit(1000),
      supabase
        .from("headlines")
        .select("id, created_at")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(1000),
      supabase
        .from("outlets")
        .select("slug, created_at")
        .eq("is_active", true),
    ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/claims`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.9 },
    { url: `${siteUrl}/headlines`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.9 },
    { url: `${siteUrl}/outlets`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteUrl}/methodology`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/submit`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
  ];

  const claimPages: MetadataRoute.Sitemap = (claims ?? []).map((c) => ({
    url: `${siteUrl}/claims/${c.id}`,
    lastModified: new Date(c.updated_at),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const headlinePages: MetadataRoute.Sitemap = (headlines ?? []).map((h) => ({
    url: `${siteUrl}/headlines/${h.id}`,
    lastModified: new Date(h.created_at),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const outletPages: MetadataRoute.Sitemap = (outlets ?? []).map((o) => ({
    url: `${siteUrl}/outlets/${o.slug}`,
    lastModified: new Date(o.created_at),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticPages, ...claimPages, ...headlinePages, ...outletPages];
}
