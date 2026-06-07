"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, X } from "lucide-react";
import { type Outlet } from "@/types";
import { browserSupabaseClient } from "@/lib/supabase-browser";
import { strings } from "@/lib/strings";
import { useLang } from "@/contexts/lang-context";

interface SubmitFormProps {
  outlets: Outlet[];
}

export function SubmitForm({ outlets }: SubmitFormProps) {
  const lang = useLang();
  const t = (s: { ml: string; en: string }) => s[lang];
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [headlineText, setHeadlineText] = useState("");
  const [outletId, setOutletId] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [approximateDate, setApproximateDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [moderatorNotes, setModeratorNotes] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [status, setStatus] = useState<"idle" | "uploading" | "submitting" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  function handleFileSelect(file: File) {
    if (!file.type.startsWith("image/")) {
      setErrorMsg(t(strings.submitForm.errImageOnly));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg(t(strings.submitForm.errFileSize));
      return;
    }
    setErrorMsg("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  }

  function removeImage() {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!headlineText.trim()) {
      setErrorMsg(t(strings.submitForm.errHeadlineRequired));
      return;
    }
    if (!outletId) {
      setErrorMsg(t(strings.submitForm.errOutletRequired));
      return;
    }
    if (!imageFile) {
      setErrorMsg(t(strings.submitForm.errScreenshotRequired));
      return;
    }
    if (sourceUrl && !isValidUrl(sourceUrl)) {
      setErrorMsg(t(strings.submitForm.errInvalidUrl));
      return;
    }

    setStatus("uploading");

    const ext = imageFile.name.split(".").pop() ?? "jpg";
    const path = `public/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { data: uploadData, error: uploadError } =
      await browserSupabaseClient.storage
        .from("headlines")
        .upload(path, imageFile, { contentType: imageFile.type });

    if (uploadError || !uploadData) {
      setStatus("error");
      setErrorMsg(t(strings.submitForm.errUploadFailed));
      return;
    }

    const { data: urlData } = browserSupabaseClient.storage
      .from("headlines")
      .getPublicUrl(uploadData.path);

    const imageUrl = urlData.publicUrl;

    setStatus("submitting");

    try {
      const res = await fetch("/api/submit-headline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline_text: headlineText,
          outlet_id: outletId === "other" ? null : outletId,
          image_url: imageUrl,
          source_url: sourceUrl || undefined,
          approximate_date: approximateDate || undefined,
          moderator_notes: moderatorNotes || undefined,
        }),
      });

      const data = (await res.json()) as {
        success: boolean;
        headline_id?: string;
        error?: string;
      };

      if (data.success && data.headline_id) {
        router.push(`/headlines/${data.headline_id}?submitted=1`);
      } else {
        setStatus("error");
        setErrorMsg(data.error ?? t(strings.submitForm.errSubmitFailed));
      }
    } catch {
      setStatus("error");
      setErrorMsg(t(strings.submitForm.errGeneric));
    }
  }

  const isLoading = status === "uploading" || status === "submitting";
  const loadingLabel =
    status === "uploading" ? t(strings.submitForm.uploadingLabel) : t(strings.submitForm.submittingLabel);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Headline text */}
      <div className="space-y-2">
        <Label className="font-manjari text-base font-bold text-minimal-text" lang="ml">
          {t(strings.submitForm.headlineLabel)}
        </Label>
        <Textarea
          value={headlineText}
          onChange={(e) => setHeadlineText(e.target.value)}
          maxLength={500}
          rows={3}
          className="resize-none font-noto-serif text-base border-minimal-border"
          placeholder={t(strings.submitForm.headlinePlaceholder)}
          required
        />
        <p className="text-right font-manjari text-xs text-minimal-muted">
          {headlineText.length}/500
        </p>
      </div>

      {/* Outlet */}
      <div className="space-y-2">
        <Label className="font-manjari text-base font-bold text-minimal-text" lang="ml">
          {t(strings.submitForm.outletLabel)}
        </Label>
        <Select onValueChange={(v) => v !== null && setOutletId(v)} value={outletId}>
          <SelectTrigger className="font-manjari border-minimal-border">
            <SelectValue placeholder={t(strings.submitForm.outletPlaceholder)} />
          </SelectTrigger>
          <SelectContent>
            {[...outlets]
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((outlet) => (
                <SelectItem key={outlet.id} value={outlet.id}>
                  {outlet.name}
                </SelectItem>
              ))}
            <SelectItem value="other">{t(strings.submitForm.outletOther)}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Screenshot upload */}
      <div className="space-y-2">
        <Label className="font-manjari text-base font-bold text-minimal-text" lang="ml">
          {t(strings.submitForm.screenshotLabel)}
        </Label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
          id="screenshot-upload"
        />

        {imagePreview ? (
          <div className="relative overflow-hidden rounded-md border border-minimal-border">
            <Image
              src={imagePreview}
              alt="Preview"
              width={800}
              height={400}
              className="h-64 w-full object-contain bg-minimal-bg"
            />
            <button
              type="button"
              onClick={removeImage}
              className="absolute right-2 top-2 rounded-md bg-minimal-text/80 p-1 text-white hover:bg-minimal-text"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <label
            htmlFor="screenshot-upload"
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-4 py-8 transition-colors ${
              isDragging
                ? "border-minimal-primary bg-minimal-primary-light"
                : "border-minimal-border hover:border-minimal-primary/50 hover:bg-minimal-bg"
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <Upload size={28} className="text-minimal-muted" />
            <div className="text-center">
              <p className="font-manjari text-sm font-bold text-minimal-text" lang="ml">
                {t(strings.submitForm.screenshotDrop)}
              </p>
              <p className="mt-1 font-manjari text-xs text-minimal-muted" lang="ml">
                {t(strings.submitForm.screenshotHint)}
              </p>
            </div>
          </label>
        )}
      </div>

      {/* Source URL */}
      <div className="space-y-2">
        <Label className="font-manjari text-base font-bold text-minimal-text" lang="ml">
          {t(strings.submitForm.sourceLinkLabel)}
        </Label>
        <Input
          type="url"
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          placeholder="https://..."
          className="text-sm border-minimal-border"
        />
      </div>

      {/* Approximate date */}
      <div className="space-y-2">
        <Label className="font-manjari text-base font-bold text-minimal-text" lang="ml">
          {t(strings.submitForm.dateLabel)}
        </Label>
        <Input
          type="date"
          value={approximateDate}
          onChange={(e) => setApproximateDate(e.target.value)}
          className="font-manjari text-sm border-minimal-border"
        />
      </div>

      {/* Moderator notes */}
      <div className="space-y-2">
        <Label className="font-manjari text-base font-bold text-minimal-text" lang="ml">
          {t(strings.submitForm.notesLabel)}
        </Label>
        <Textarea
          value={moderatorNotes}
          onChange={(e) => setModeratorNotes(e.target.value)}
          maxLength={300}
          rows={2}
          className="resize-none font-noto-serif text-sm border-minimal-border"
          placeholder={t(strings.submitForm.notesPlaceholder)}
        />
        <p className="text-right font-manjari text-xs text-minimal-muted">
          {moderatorNotes.length}/300
        </p>
      </div>

      {/* Error */}
      {errorMsg && (
        <div className="rounded-md bg-red-50 px-4 py-3 border border-red-100">
          <p className="font-manjari text-sm text-brand-red" lang="ml">
            {errorMsg}
          </p>
        </div>
      )}

      <Button
        type="submit"
        disabled={isLoading || !imageFile}
        className="flex h-12 w-full items-center justify-center rounded-md bg-minimal-primary px-4 pt-1 font-manjari text-base font-bold leading-none text-white shadow-sm transition-opacity hover:bg-minimal-primary/90 disabled:opacity-60"
        lang="ml"
      >
        {isLoading ? loadingLabel : t(strings.submitForm.submitButton)}
      </Button>
    </form>
  );
}

function isValidUrl(url: string) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
