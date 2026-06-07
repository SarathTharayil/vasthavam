"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronDown } from "lucide-react";
import { strings } from "@/lib/strings";
import { useLang } from "@/contexts/lang-context";

interface CommunityNoteFormProps {
  claimId: string;
}

const noteTypeOptions = [
  { value: "missing_context", label: strings.noteType.missing_context.ml },
  { value: "correction", label: strings.noteType.correction.ml },
  { value: "supporting_source", label: strings.noteType.supporting_source.ml },
  { value: "outdated", label: strings.noteType.outdated.ml },
];

export function CommunityNoteForm({ claimId }: CommunityNoteFormProps) {
  const lang = useLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const [expanded, setExpanded] = useState(false);
  const [noteType, setNoteType] = useState("");
  const [noteText, setNoteText] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceDescription, setSourceDescription] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!noteType || !noteText.trim() || !sourceUrl.trim() || !sourceDescription.trim()) {
      setErrorMsg(t(strings.noteForm.errAllRequired));
      return;
    }

    try {
      new URL(sourceUrl);
    } catch {
      setErrorMsg(t(strings.noteForm.errInvalidUrl));
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/submit-note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          claim_id: claimId,
          note_text: noteText,
          note_type: noteType,
          source_url: sourceUrl,
          source_description: sourceDescription,
        }),
      });
      const data = (await res.json()) as { success: boolean; error?: string };
      if (data.success) {
        setStatus("success");
      } else {
        setStatus("error");
        setErrorMsg(data.error ?? t(strings.noteForm.errGeneric));
      }
    } catch {
      setStatus("error");
      setErrorMsg(t(strings.noteForm.errGeneric));
    }
  }

  return (
    <div className="rounded-lg border border-border">
      <button
        className="flex w-full items-center justify-between px-5 py-4 text-left font-manjari text-sm font-medium text-navy hover:bg-bg"
        onClick={() => setExpanded(!expanded)}
        lang="ml"
      >
        <span>{t(strings.noteForm.expandButton)}</span>
        <ChevronDown
          size={16}
          className={`transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </button>

      {expanded && (
        <div className="border-t border-border px-5 pb-5 pt-4">
          {status === "success" ? (
            <div className="rounded-lg bg-teal-light p-4">
              <p className="font-manjari text-sm text-teal" lang="ml">
                {t(strings.noteForm.success)}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="font-manjari text-sm" lang="ml">
                  {t(strings.noteForm.typeLabel)}
                </Label>
                <Select onValueChange={(v) => v !== null && setNoteType(v)} value={noteType}>
                  <SelectTrigger className="font-manjari">
                    <SelectValue placeholder={t(strings.noteForm.typePlaceholder)} />
                  </SelectTrigger>
                  <SelectContent>
                    {noteTypeOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value} className="font-manjari">
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="font-manjari text-sm" lang="ml">
                  {t(strings.noteForm.noteLabel)}
                </Label>
                <Textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  maxLength={500}
                  rows={3}
                  className="resize-none font-noto-serif text-sm"
                  placeholder={t(strings.noteForm.notePlaceholder)}
                />
                <p className="text-right font-manjari text-xs text-slate">
                  {noteText.length}/500
                </p>
              </div>

              <div className="space-y-1.5">
                <Label className="font-manjari text-sm" lang="ml">
                  {t(strings.noteForm.sourceUrlLabel)}
                </Label>
                <Input
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://..."
                  className="text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="font-manjari text-sm" lang="ml">
                  {t(strings.noteForm.sourceDescLabel)}
                </Label>
                <Textarea
                  value={sourceDescription}
                  onChange={(e) => setSourceDescription(e.target.value)}
                  maxLength={200}
                  rows={2}
                  className="resize-none font-noto-serif text-sm"
                  placeholder={t(strings.noteForm.sourceDescPlaceholder)}
                />
                <p className="text-right font-manjari text-xs text-slate">
                  {sourceDescription.length}/200
                </p>
              </div>

              {errorMsg && (
                <p className="font-manjari text-sm text-brand-red" lang="ml">
                  {errorMsg}
                </p>
              )}

              <div>
                <Button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full rounded-full bg-teal font-manjari text-sm hover:bg-teal/90"
                  lang="ml"
                >
                  {status === "loading" ? t(strings.noteForm.submittingLabel) : t(strings.noteForm.submitButton)}
                </Button>
                <p className="mt-2 text-center font-manjari text-xs text-slate" lang="ml">
                  {t(strings.noteForm.disclaimer)}
                </p>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
