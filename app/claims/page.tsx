import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase";
import { ClaimCard } from "@/components/claim-card";
import { type Claim, type ClaimStatus } from "@/types";
import { decodeCursor } from "@/lib/utils";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

const STATUS_KEYS: ClaimStatus[] = [
  "true", "mostly_true", "half_true", "misleading",
  "false", "unverifiable", "outdated", "pending",
];

interface SearchParams {
  status?: string;
  outlet?: string;
  sort?: string;
  cursor?: string;
}

export default async function ClaimsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const supabase = createServerSupabaseClient();

  const statusOptions: { value: ClaimStatus; label: string }[] = STATUS_KEYS.map((key) => ({
    value: key,
    label: t(strings.verdict[key]),
  }));

  const sortOptions = [
    { value: "newest", label: t(strings.claimsPage.sortNewest) },
    { value: "oldest", label: t(strings.claimsPage.sortOldest) },
    { value: "updated", label: t(strings.claimsPage.sortUpdated) },
  ];

  const selectedStatuses = searchParams.status
    ? (searchParams.status.split(",") as ClaimStatus[])
    : STATUS_KEYS.slice();
  const selectedOutlet = searchParams.outlet ?? "";
  const sort = searchParams.sort ?? "newest";

  // Fetch outlets for filter
  const { data: outlets } = await supabase
    .from("outlets")
    .select("id, name, slug, outlet_type, is_active, created_at, name_malayalam, ownership, ownership_source_url, political_connections, political_connections_source_url, founded_year, editorial_policy_url, logo_url, website_url")
    .order("name");

  // Build query
  let query = supabase
    .from("claims")
    .select(
      "*, outlet:outlets(id, name, slug, outlet_type), community_notes(id)"
    )
    .in("status", selectedStatuses);

  if (selectedOutlet) {
    const outlet = (outlets ?? []).find((o) => o.slug === selectedOutlet);
    if (outlet) query = query.eq("outlet_id", outlet.id);
  }

  // Cursor pagination
  const cursor = searchParams.cursor ? decodeCursor(searchParams.cursor) : null;
  if (cursor) {
    if (sort === "oldest") {
      query = query.gt("created_at", cursor.createdAt);
    } else {
      query = query.lt("created_at", cursor.createdAt);
    }
  }

  if (sort === "oldest") {
    query = query.order("created_at", { ascending: true });
  } else if (sort === "updated") {
    query = query.order("updated_at", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data: claims } = await query.limit(PAGE_SIZE + 1);

  const hasMore = (claims?.length ?? 0) > PAGE_SIZE;
  const displayClaims = ((claims ?? []) as unknown as Claim[]).slice(
    0,
    PAGE_SIZE
  );

  const lastClaim = displayClaims[displayClaims.length - 1];
  const nextCursor =
    hasMore && lastClaim
      ? Buffer.from(
          JSON.stringify({ createdAt: lastClaim.created_at, id: lastClaim.id })
        ).toString("base64")
      : null;

  function buildUrl(params: Record<string, string | undefined>) {
    const p = new URLSearchParams();
    const merged = {
      status: selectedStatuses.join(","),
      outlet: selectedOutlet || undefined,
      sort: sort !== "newest" ? sort : undefined,
      ...params,
    };
    Object.entries(merged).forEach(([k, v]) => {
      if (v) p.set(k, v);
    });
    return `/claims?${p.toString()}`;
  }

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1
          className="mb-8 font-manjari text-3xl font-bold text-navy sm:text-4xl"
          lang="ml"
        >
          {t(strings.claimsPage.pageTitle)}
        </h1>

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Filters sidebar */}
          <aside className="w-full lg:w-64 shrink-0">
            <div className="rounded-lg border border-border bg-white p-5">
              <h2
                className="mb-4 font-manjari text-base font-bold text-navy"
                lang="ml"
              >
                {t(strings.claimsPage.filtersHeading)}
              </h2>

              {/* Status filter */}
              <div className="mb-5">
                <h3
                  className="mb-2 font-manjari text-xs font-semibold uppercase tracking-wide text-slate"
                  lang="ml"
                >
                  {t(strings.claimsPage.verdictFilter)}
                </h3>
                <div className="space-y-2">
                  {statusOptions.map((opt) => {
                    const isChecked = selectedStatuses.includes(opt.value);
                    const newStatuses = isChecked
                      ? selectedStatuses.filter((s) => s !== opt.value)
                      : [...selectedStatuses, opt.value];
                    return (
                      <Link
                        key={opt.value}
                        href={buildUrl({
                          status: newStatuses.join(","),
                          cursor: undefined,
                        })}
                        className="flex items-center gap-2"
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            isChecked
                              ? "border-teal bg-teal"
                              : "border-border bg-white"
                          }`}
                        >
                          {isChecked && (
                            <span className="text-white text-[10px] leading-none">
                              ✓
                            </span>
                          )}
                        </span>
                        <span
                          className="font-manjari text-sm text-navy"
                          lang="ml"
                        >
                          {opt.label}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Outlet filter */}
              <div className="mb-5">
                <h3
                  className="mb-2 font-manjari text-xs font-semibold uppercase tracking-wide text-slate"
                  lang="ml"
                >
                  {t(strings.claimsPage.outletFilter)}
                </h3>
                <div className="space-y-1.5">
                  <Link
                    href={buildUrl({ outlet: undefined, cursor: undefined })}
                    className={`block rounded px-2 py-1 font-manjari text-sm ${
                      !selectedOutlet
                        ? "bg-teal-light font-medium text-teal"
                        : "text-navy hover:bg-bg"
                    }`}
                    lang="ml"
                  >
                    {t(strings.common.all)}
                  </Link>
                  {(outlets ?? []).map((outlet) => (
                    <Link
                      key={outlet.id}
                      href={buildUrl({
                        outlet: outlet.slug,
                        cursor: undefined,
                      })}
                      className={`block rounded px-2 py-1 font-manjari text-sm ${
                        selectedOutlet === outlet.slug
                          ? "bg-teal-light font-medium text-teal"
                          : "text-navy hover:bg-bg"
                      }`}
                    >
                      {outlet.name}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <h3
                  className="mb-2 font-manjari text-xs font-semibold uppercase tracking-wide text-slate"
                  lang="ml"
                >
                  {t(strings.claimsPage.sortFilter)}
                </h3>
                <div className="space-y-1.5">
                  {sortOptions.map((opt) => (
                    <Link
                      key={opt.value}
                      href={buildUrl({ sort: opt.value, cursor: undefined })}
                      className={`block rounded px-2 py-1 font-manjari text-sm ${
                        sort === opt.value
                          ? "bg-teal-light font-medium text-teal"
                          : "text-navy hover:bg-bg"
                      }`}
                      lang="ml"
                    >
                      {opt.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Results */}
          <div className="flex-1 min-w-0">
            {selectedStatuses.includes("pending") &&
              selectedStatuses.length === 1 && (
                <div className="mb-4 rounded-lg border border-border bg-teal-light px-4 py-3">
                  <p className="font-manjari text-sm text-teal" lang="ml">
                    {t(strings.claimsPage.pendingNotice)}
                  </p>
                </div>
              )}

            {displayClaims.length === 0 ? (
              <div className="rounded-lg border border-border bg-white px-6 py-16 text-center">
                <p className="font-manjari text-slate" lang="ml">
                  {t(strings.claimsPage.noResults)}
                </p>
              </div>
            ) : (
              <>
                <p className="mb-4 font-manjari text-sm text-slate" lang="ml">
                  {displayClaims.length}{" "}
                  {displayClaims.length === 1
                    ? t(strings.claimsPage.resultSingular)
                    : t(strings.claimsPage.resultPlural)}
                  {hasMore ? ` ${t(strings.claimsPage.hasMore)}` : ""}
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {displayClaims.map((claim) => (
                    <ClaimCard
                      key={claim.id}
                      claim={claim}
                      noteCount={
                        Array.isArray(
                          (claim as Claim & { community_notes?: { id: string }[] }).community_notes
                        )
                          ? ((claim as Claim & { community_notes?: { id: string }[] }).community_notes ?? []).length
                          : 0
                      }
                    />
                  ))}
                </div>

                {hasMore && nextCursor && (
                  <div className="mt-8 text-center">
                    <Link
                      href={buildUrl({ cursor: nextCursor })}
                      className="inline-block rounded-full border border-teal px-6 py-2.5 font-manjari text-sm font-medium text-teal transition-colors hover:bg-teal hover:text-white"
                      lang="ml"
                    >
                      {t(strings.common.loadMore)}
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
