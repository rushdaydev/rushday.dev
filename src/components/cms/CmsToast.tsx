"use client";

import { useEffect } from "react";
import { Check, AlertCircle, X } from "lucide-react";

export type ToastState = {
  tone: "success" | "error";
  message: string;
} | null;

type CmsToastProps = {
  toast: ToastState;
  onDismiss: () => void;
};

export function CmsToast({ toast, onDismiss }: CmsToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, 4200);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-5 bottom-5 z-50 flex max-w-md items-center gap-3 border border-white/15 bg-surface-raised px-4 py-3 text-sm text-white shadow-lg"
    >
      {toast.tone === "success" ? (
        <Check size={16} className="shrink-0 text-emerald-400" aria-hidden="true" />
      ) : (
        <AlertCircle size={16} className="shrink-0 text-red-400" aria-hidden="true" />
      )}
      <span className="min-w-0 flex-1 leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="grid size-7 shrink-0 cursor-pointer place-items-center text-white/50 transition-colors hover:text-white"
      >
        <X size={14} />
      </button>
    </div>
  );
}
