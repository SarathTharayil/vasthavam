import { createServerSupabaseClient } from "@/lib/supabase";
import { SubmitForm } from "@/components/submit-form";
import { type Outlet } from "@/types";
import type { Metadata } from "next";
import { strings } from "@/lib/strings";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = {
  title: strings.nav.submitHeadline.ml,
};

export default async function SubmitPage() {
  const lang = getLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const supabase = createServerSupabaseClient();
  const { data: outlets } = await supabase
    .from("outlets")
    .select("*")
    .eq("is_active", true)
    .order("name");

  return (
    <div className="min-h-screen bg-minimal-bg text-minimal-text">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="mb-8">
          <h1
            className="font-manjari text-3xl font-bold text-minimal-text sm:text-4xl"
            lang="ml"
          >
            {t(strings.submitPage.pageTitle)}
          </h1>
          <p
            className="mt-3 font-manjari text-base leading-relaxed text-minimal-muted"
            lang="ml"
          >
            {t(strings.submitPage.pageDesc)}
          </p>
        </div>

        <div className="rounded-md border border-minimal-border bg-white p-6 shadow-sm sm:p-8">
          <SubmitForm outlets={(outlets ?? []) as Outlet[]} />
        </div>

        <div className="mt-6 rounded-md bg-minimal-primary-light px-4 py-3">
          <p className="font-manjari text-sm text-minimal-primary" lang="ml">
            <strong>{t(strings.submitPage.privacyLabel)}</strong>{" "}
            {t(strings.submitPage.privacyNotice)}
          </p>
        </div>
      </div>
    </div>
  );
}
