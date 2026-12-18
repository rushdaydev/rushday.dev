import { Suspense } from "react";
import { AlertCircle } from "lucide-react";
import { SkillsManager } from "@/components/cms/SkillsManager";
import { getCmsSkills } from "@/lib/content-repository";

async function SkillsContent() {
  const { skills, error } = await getCmsSkills();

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
      <SkillsManager initialSkills={skills} />
    </div>
  );
}

export default function CmsSkillsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-10 w-44 bg-white/5" />
          <div className="h-64 border border-white/10 bg-surface" />
        </div>
      }
    >
      <SkillsContent />
    </Suspense>
  );
}
