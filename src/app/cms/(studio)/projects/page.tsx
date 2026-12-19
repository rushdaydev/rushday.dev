import { Suspense } from "react";
import { AlertCircle } from "lucide-react";
import { ProjectsManager } from "@/components/cms/ProjectsManager";
import { isR2Configured } from "@/lib/cms/r2";
import { getCmsProjects } from "@/lib/content-repository";

async function ProjectsContent() {
  const { projects, error } = await getCmsProjects();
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
      <ProjectsManager
        initialProjects={projects}
        r2UploadEnabled={r2UploadEnabled}
      />
    </div>
  );
}

export default function CmsProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-10 w-44 bg-white/5" />
          <div className="h-64 border border-white/10 bg-surface" />
        </div>
      }
    >
      <ProjectsContent />
    </Suspense>
  );
}
