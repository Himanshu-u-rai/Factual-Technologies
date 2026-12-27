"use client";

import React, { useRef, useState } from "react";
import { Upload } from "lucide-react";

const MAX_UPLOAD_BYTES = 1_800_000;
const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/avif";

type UploadButtonSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<UploadButtonSize, string> = {
  sm: "min-h-[30px] rounded-lg px-2.5 py-1 text-[11px]",
  md: "min-h-[38px] rounded-xl px-3 py-1.5 text-xs",
  lg: "min-h-[44px] rounded-xl px-3.5 py-2 text-xs",
};

interface ImageUploadButtonProps {
  onUploaded: (url: string) => void;
  label?: string;
  size?: UploadButtonSize;
  className?: string;
}

export default function ImageUploadButton({
  onUploaded,
  label = "Upload image",
  size = "md",
  className = "",
}: ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);

    if (file.size === 0) {
      setError("Selected file is empty.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      const mb = (file.size / 1_000_000).toFixed(2);
      setError(`File is ${mb} MB. Max allowed size is 1.8 MB.`);
      event.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
        credentials: "same-origin",
      });

      let data: { ok?: boolean; error?: string; media?: { url?: string } } | null = null;
      try {
        data = (await res.json()) as { ok?: boolean; error?: string; media?: { url?: string } };
      } catch {
        data = null;
      }

      if (!res.ok || !data?.ok || typeof data.media?.url !== "string" || !data.media.url) {
        setError(data?.error || `Upload failed (HTTP ${res.status}).`);
        return;
      }

      onUploaded(data.media.url);
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-1 shrink-0">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        onChange={handleFileChange}
        disabled={uploading}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        aria-busy={uploading}
        className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap border border-slate-200 bg-white font-semibold text-slate-700 shadow-2xs transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${SIZE_CLASSES[size]} ${className}`}
      >
        <Upload className={`w-3.5 h-3.5 shrink-0 ${uploading ? "animate-pulse" : ""}`} aria-hidden="true" />
        <span>{uploading ? "Uploading..." : label}</span>
      </button>
      {error && (
        <p role="alert" className="max-w-[220px] text-[11px] font-medium leading-snug text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
