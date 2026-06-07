"use client";

import { useRef, useState } from "react";
import { createClaim, updateClaim } from "@/app/actions/admin";
import type { Claim, Evidence, Outlet, ClaimStatus, ClaimType } from "@/types";

interface ClaimFormProps {
  outlets: Pick<Outlet, "id" | "name">[];
  claim?: Claim;
  headlineId?: string;
}

const CLAIM_TYPES: ClaimType[] = ["statistic", "policy", "event", "allegation", "promise"];
const STATUSES: ClaimStatus[] = [
  "pending", "true", "mostly_true", "half_true",
  "misleading", "false", "unverifiable", "outdated",
];
const VERDICT_COLORS: Record<ClaimStatus, string> = {
  true: "#1A6B3C", mostly_true: "#0F6B6B", half_true: "#5B7FA6",
  misleading: "#C4862A", false: "#B82B2B", unverifiable: "#6B7280",
  outdated: "#8B5CF6", pending: "#9CA3AF",
};

const BLANK_EVIDENCE: Evidence = { url: "", description: "", level: 1, added_at: "" };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block font-manjari text-[11.5px] font-semibold text-[#4A5878] mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "w-full border border-[#D1D9E6] rounded-[7px] px-3 py-2 font-manjari text-[13.5px] text-navy outline-none focus:border-teal transition-colors";
const selectCls = inputCls + " bg-white";

export function ClaimForm({ outlets, claim, headlineId }: ClaimFormProps) {
  const [evidence, setEvidence] = useState<Evidence[]>(
    claim?.evidence?.length ? claim.evidence : []
  );
  const [pending, setPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const isEdit = !!claim;

  const addEvidence = () =>
    setEvidence((prev) => [
      ...prev,
      { ...BLANK_EVIDENCE, added_at: new Date().toISOString() },
    ]);

  const removeEvidence = (i: number) =>
    setEvidence((prev) => prev.filter((_, idx) => idx !== i));

  const updateEvidence = (
    i: number,
    field: keyof Evidence,
    value: string | number
  ) =>
    setEvidence((prev) =>
      prev.map((e, idx) => (idx === i ? { ...e, [field]: value } : e))
    );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set(
      "evidence_json",
      JSON.stringify(
        evidence.map((ev) => ({
          url: ev.url,
          description: ev.description,
          level: Number(ev.level),
          added_at: ev.added_at || new Date().toISOString(),
        }))
      )
    );
    if (isEdit) {
      await updateClaim(fd);
    } else {
      await createClaim(fd);
    }
    setPending(false);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
      {isEdit && <input type="hidden" name="id" value={claim.id} />}
      {headlineId && <input type="hidden" name="headline_id" value={headlineId} />}

      {/* Core text */}
      <div className="bg-white rounded-[10px] border border-[#D1D9E6] p-5 space-y-4">
        <h3 className="font-manjari font-bold text-[12.5px] uppercase tracking-[0.07em] text-[#8794AD]">
          Claim text
        </h3>
        <Field label="Claim text (English) *">
          <textarea
            name="claim_text"
            required
            defaultValue={claim?.claim_text ?? ""}
            rows={3}
            className={inputCls + " resize-none"}
            placeholder="The claim as stated…"
          />
        </Field>
        <Field label="Claim text (Malayalam)">
          <textarea
            name="claim_text_malayalam"
            defaultValue={claim?.claim_text_malayalam ?? ""}
            rows={3}
            className={inputCls + " resize-none"}
            placeholder="Malayalam version…"
            lang="ml"
          />
        </Field>
      </div>

      {/* Meta */}
      <div className="bg-white rounded-[10px] border border-[#D1D9E6] p-5 space-y-4">
        <h3 className="font-manjari font-bold text-[12.5px] uppercase tracking-[0.07em] text-[#8794AD]">
          Metadata
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Verdict / Status *">
            <select name="status" defaultValue={claim?.status ?? "pending"} className={selectCls}>
              {STATUSES.map((s) => (
                <option key={s} value={s} style={{ color: VERDICT_COLORS[s] }}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Claim type">
            <select name="claim_type" defaultValue={claim?.claim_type ?? ""} className={selectCls}>
              <option value="">— Select type —</option>
              {CLAIM_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Outlet">
            <select name="outlet_id" defaultValue={claim?.outlet_id ?? ""} className={selectCls}>
              <option value="">— No outlet —</option>
              {outlets.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date of claim">
            <input
              type="date"
              name="date_of_claim"
              defaultValue={claim?.date_of_claim ?? ""}
              className={inputCls}
            />
          </Field>
        </div>
        <Field label="Topic tags (comma-separated)">
          <input
            type="text"
            name="topic_tags"
            defaultValue={(claim?.topic_tags ?? []).join(", ")}
            className={inputCls}
            placeholder="politics, health, economy…"
          />
        </Field>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="is_featured"
            name="is_featured"
            defaultChecked={claim?.is_featured ?? false}
            className="w-4 h-4 rounded border-[#D1D9E6] accent-teal"
          />
          <label
            htmlFor="is_featured"
            className="font-manjari text-[13px] text-[#4A5878] cursor-pointer"
          >
            Featured claim
          </label>
        </div>
      </div>

      {/* Verdict summary */}
      <div className="bg-white rounded-[10px] border border-[#D1D9E6] p-5 space-y-4">
        <h3 className="font-manjari font-bold text-[12.5px] uppercase tracking-[0.07em] text-[#8794AD]">
          Verdict summary
        </h3>
        <Field label="Summary (English)">
          <textarea
            name="verdict_summary"
            defaultValue={claim?.verdict_summary ?? ""}
            rows={4}
            className={inputCls + " resize-none"}
            placeholder="Explain the verdict…"
          />
        </Field>
        <Field label="Summary (Malayalam)">
          <textarea
            name="verdict_summary_malayalam"
            defaultValue={claim?.verdict_summary_malayalam ?? ""}
            rows={4}
            className={inputCls + " resize-none"}
            placeholder="Malayalam verdict…"
            lang="ml"
          />
        </Field>
      </div>

      {/* Evidence */}
      <div className="bg-white rounded-[10px] border border-[#D1D9E6] p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-manjari font-bold text-[12.5px] uppercase tracking-[0.07em] text-[#8794AD]">
            Evidence ({evidence.length})
          </h3>
          <button
            type="button"
            onClick={addEvidence}
            className="font-manjari text-[12px] font-semibold text-teal border border-teal rounded-[6px] px-3 py-1 hover:bg-[#E6F4F4] transition-colors"
          >
            + Add
          </button>
        </div>

        {evidence.length === 0 && (
          <p className="font-manjari text-[12.5px] text-[#8794AD] text-center py-4">
            No evidence yet. Click + Add to attach sources.
          </p>
        )}

        <div className="space-y-4">
          {evidence.map((ev, i) => (
            <div
              key={i}
              className="border border-[#D1D9E6] rounded-[8px] p-4 space-y-3 relative"
            >
              <button
                type="button"
                onClick={() => removeEvidence(i)}
                className="absolute top-3 right-3 w-5 h-5 flex items-center justify-center text-[#8794AD] hover:text-[#B82B2B] font-bold text-[16px] leading-none"
                title="Remove"
              >
                ×
              </button>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-manjari text-[11px] font-semibold text-[#8794AD] mb-1">
                    Source URL
                  </label>
                  <input
                    type="url"
                    value={ev.url}
                    onChange={(e) => updateEvidence(i, "url", e.target.value)}
                    className={inputCls}
                    placeholder="https://…"
                  />
                </div>
                <div>
                  <label className="block font-manjari text-[11px] font-semibold text-[#8794AD] mb-1">
                    Level (1–5)
                  </label>
                  <select
                    value={ev.level}
                    onChange={(e) => updateEvidence(i, "level", Number(e.target.value))}
                    className={selectCls}
                  >
                    {[1, 2, 3, 4, 5].map((l) => (
                      <option key={l} value={l}>
                        L{l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-manjari text-[11px] font-semibold text-[#8794AD] mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={ev.description}
                  onChange={(e) => updateEvidence(i, "description", e.target.value)}
                  className={inputCls}
                  placeholder="Describe this source…"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Hidden serialized evidence */}
        <input type="hidden" name="evidence_json" value={JSON.stringify(evidence)} />
      </div>

      {/* Submit */}
      <div className="flex items-center gap-3 pb-8">
        <button
          type="submit"
          disabled={pending}
          className="bg-navy text-white font-manjari font-semibold text-[14px] px-6 py-2.5 rounded-[8px] hover:bg-navy-90 transition-colors disabled:opacity-60"
        >
          {pending ? "Saving…" : isEdit ? "Save changes" : "Create claim"}
        </button>
        <a
          href={isEdit ? `/claims/${claim.id}` : "/admin/claims"}
          target={isEdit ? "_blank" : undefined}
          className="font-manjari text-[13px] text-[#8794AD] hover:text-navy transition-colors"
        >
          {isEdit ? "View public page ↗" : "Cancel"}
        </a>
      </div>
    </form>
  );
}
