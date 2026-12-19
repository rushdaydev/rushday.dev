"use client";

import { useState, useTransition } from "react";
import { Download } from "lucide-react";
import { exportCmsBackupAction } from "@/app/cms/actions";
import { CmsToast, type ToastState } from "./CmsToast";

export function BackupExportButton() {
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<ToastState>(null);

  const handleExport = () => {
    startTransition(async () => {
      const result = await exportCmsBackupAction();
      if (!result.ok || !result.data) {
        setToast({
          tone: "error",
          message: result.error ?? "Failed to export backup.",
        });
        return;
      }

      const blob = new Blob([result.data.json], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = result.data.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      setToast({
        tone: "success",
        message: `Backup exported (${result.data.counts.projects} projects, ${result.data.counts.skills} capabilities).`,
      });
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={handleExport}
        disabled={isPending}
        className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 border border-white/15 bg-surface px-4 py-2 text-xs font-medium text-white/85 transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
      >
        <Download size={14} aria-hidden="true" />
        <span>{isPending ? "Exporting..." : "Export Backup (JSON)"}</span>
      </button>
      <CmsToast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
