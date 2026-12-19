"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const ACCEPT_TYPES = "image/avif,image/webp,image/png,image/jpeg";

type R2ImageUploadButtonProps = {
  enabled: boolean;
  folder: "projects" | "media";
  slugHint?: string;
  onUploaded: (url: string) => void;
  onError: (message: string) => void;
};

export function R2ImageUploadButton({
  enabled,
  folder,
  slugHint,
  onUploaded,
  onError,
}: R2ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  if (!enabled) {
    return (
      <span
        title="Add R2_* environment variables in Vercel to enable direct upload"
        className="font-mono text-[11px] text-white/40 whitespace-nowrap"
      >
        R2 upload optional (env not set)
      </span>
    );
  }

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size === 0) {
      onError("Selected file is empty.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      onError("Image exceeds 4 MB limit. Optimize to AVIF or WebP first.");
      event.target.value = "";
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      if (slugHint?.trim()) {
        formData.append("slug", slugHint.trim());
      }

      const endpoint = window.location.pathname.startsWith("/cms")
        ? "/cms/api/upload"
        : "/api/upload";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "X-Requested-With": "rushday-cms",
        },
        body: formData,
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; data?: { url?: string }; error?: string }
        | null;

      if (!response.ok || !payload?.ok || !payload.data?.url) {
        onError(payload?.error ?? "Failed to upload image to Cloudflare R2.");
        return;
      }

      onUploaded(payload.data.url);
    } catch {
      onError("Upload failed due to a network error.");
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_TYPES}
        onChange={handleFileChange}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      />
      <button
        type="button"
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex min-h-7 cursor-pointer items-center gap-1.5 border border-white/15 bg-ink px-2.5 py-1 text-xs font-medium text-white/80 transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
      >
        <Upload size={12} aria-hidden="true" />
        <span>{isUploading ? "Uploading..." : "Upload to R2"}</span>
      </button>
    </>
  );
}
