import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase";
import type { Metadata } from "next";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: strings.outletsPage.pageTitle.ml,
};

export default async function OutletsPage() {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const supabase = createServerSupabaseClient();

  const { data: outlets } = await supabase
    .from("outlets")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  // Get headline counts per outlet
  const { data: headlineCounts } = await supabase
    .from("headlines")
    .select("outlet_id");

  const countMap: Record<string, number> = {};
  (headlineCounts ?? []).forEach((h) => {
    if (h.outlet_id) {
      countMap[h.outlet_id] = (countMap[h.outlet_id] ?? 0) + 1;
    }
  });

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1
          className="mb-2 font-manjari text-3xl font-bold text-navy sm:text-4xl"
          lang="ml"
        >
          {t(strings.outletsPage.pageTitle)}
        </h1>
        <p className="mb-10 font-manjari text-base text-slate" lang="ml">
          {t(strings.outletsPage.pageDesc)}
        </p>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(outlets ?? []).map((outlet) => (
            <Link
              key={outlet.id}
              href={`/outlets/${outlet.slug}`}
              className="group rounded-xl border border-border bg-white p-6 transition-shadow hover:shadow-sm"
            >
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <h2 className="font-manjari text-lg font-bold text-navy group-hover:text-teal">
                    {outlet.name}
                  </h2>
                  {outlet.name_malayalam && (
                    <p className="font-manjari text-sm text-slate" lang="ml">
                      {outlet.name_malayalam}
                    </p>
                  )}
                </div>
                <span className="rounded-full bg-teal-light px-2.5 py-1 font-manjari text-xs font-medium text-teal" lang="ml">
                  {t(strings.outletType[outlet.outlet_type as keyof typeof strings.outletType] ?? { ml: outlet.outlet_type, en: outlet.outlet_type })}
                </span>
              </div>

              <div className="flex flex-wrap gap-4 font-manjari text-sm text-slate">
                {outlet.founded_year && (
                  <span lang="ml">
                    <span className="font-medium text-navy">{t(strings.outletsPage.founded)}</span>{" "}
                    {outlet.founded_year}
                  </span>
                )}
                <span lang="ml">
                  <span className="font-medium text-navy">{t(strings.outletsPage.archived)}</span>{" "}
                  {countMap[outlet.id] ?? 0} {t(strings.common.headlinesWord)}
                </span>
              </div>

              <p className="mt-4 font-manjari text-xs font-medium text-teal group-hover:underline" lang="ml">
                {t(strings.common.viewProfile)}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
