import { Suspense } from "react";
import { AlertCircle } from "lucide-react";
import { SiteSettingsEditor } from "@/components/cms/SiteSettingsEditor";
import { isR2Configured } from "@/lib/cms/r2";
import { getCmsSiteSettings } from "@/lib/content-repository";

async function SettingsContent() {
  const { settings, error } = await getCmsSiteSettings();
  const r2UploadEnabled = isR2Configured();

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-400" />
          <span className="font-mono text-xs">{error}</span>
        </div>
      )}
      <SiteSettingsEditor
        initialSettings={settings}
        r2UploadEnabled={r2UploadEnabled}
      />
    </div>
  );
}

export default function CmsSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-10 w-44 bg-white/5" />
          <div className="h-80 border border-white/10 bg-surface" />
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
