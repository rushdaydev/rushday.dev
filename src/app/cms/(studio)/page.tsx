import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, AlertCircle } from "lucide-react";
import { BackupExportButton } from "@/components/cms/BackupExportButton";
import {
  getCmsProjects,
  getCmsSiteSettings,
  getCmsSkills,
} from "@/lib/content-repository";

async function OverviewContent() {
  const [projectsResult, skillsResult, settingsResult] = await Promise.all([
    getCmsProjects(),
    getCmsSkills(),
    getCmsSiteSettings(),
  ]);

  const projects = projectsResult.projects;
  const skills = skillsResult.skills;
  const publishedProjects = projects.filter((p) => p.is_published).length;
  const draftProjects = projects.length - publishedProjects;
  const featuredProject = projects.find((p) => p.featured);
  const publishedSkills = skills.filter((s) => s.is_published).length;
  const firstError =
    projectsResult.error ?? skillsResult.error ?? settingsResult.error;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            Overview
          </h1>
          <p className="mt-1.5 text-sm text-white/60">
            Direct content control for {settingsResult.settings.profile.name}.
            Changes publish immediately to rushday.dev.
          </p>
        </div>
        <BackupExportButton />
      </div>

      {firstError && (
        <div
          role="alert"
          className="flex items-start gap-3 border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0 text-amber-400" />
          <div>
            <p className="font-medium text-amber-100">
              Supabase query returned an error
            </p>
            <p className="mt-1 font-mono text-xs text-amber-200/85">
              {firstError}
            </p>
            <p className="mt-2 text-xs text-amber-200/80">
              Ensure <code className="font-mono">supabase/schema.sql</code> has
              been applied and your user UUID is registered in{" "}
              <code className="font-mono">public.cms_owners</code>.
            </p>
          </div>
        </div>
      )}

      {/* Hairline Stat Grid */}
      <div className="grid grid-cols-2 border border-white/10 bg-surface md:grid-cols-4">
        <div className="border-r border-b border-white/10 p-5 md:border-b-0">
          <p className="text-xs text-white/55">Published Projects</p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-white">
            {publishedProjects}
          </p>
        </div>
        <div className="border-b border-white/10 p-5 md:border-r md:border-b-0">
          <p className="text-xs text-white/55">Draft Projects</p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-white">
            {draftProjects}
          </p>
        </div>
        <div className="border-r border-white/10 p-5">
          <p className="text-xs text-white/55">Active Capabilities</p>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-white">
            {publishedSkills}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-white/55">Featured Flagship</p>
          <p className="mt-2 truncate text-lg font-semibold text-white">
            {featuredProject ? featuredProject.title : "None set"}
          </p>
        </div>
      </div>

      {/* Quick Navigation Rows */}
      <div className="border border-white/10 bg-surface">
        <div className="border-b border-white/10 px-5 py-3.5">
          <h2 className="text-xs font-medium text-white/60">Content Areas</h2>
        </div>
        <ul className="divide-y divide-white/10">
          <li>
            <Link
              href="/projects"
              className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.02]"
            >
              <div>
                <p className="text-sm font-medium text-white">Projects</p>
                <p className="mt-0.5 text-xs text-white/55">
                  Add, reorder, toggle publish status, and pick your flagship
                  featured project.
                </p>
              </div>
              <ArrowRight
                size={16}
                className="shrink-0 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
              />
            </Link>
          </li>
          <li>
            <Link
              href="/skills"
              className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.02]"
            >
              <div>
                <p className="text-sm font-medium text-white">Capabilities</p>
                <p className="mt-0.5 text-xs text-white/55">
                  Update skill groups, tools, and summaries in the Capabilities
                  section.
                </p>
              </div>
              <ArrowRight
                size={16}
                className="shrink-0 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
              />
            </Link>
          </li>
          <li>
            <Link
              href="/settings"
              className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.02]"
            >
              <div>
                <p className="text-sm font-medium text-white">Site Content</p>
                <p className="mt-0.5 text-xs text-white/55">
                  Edit profile identity, Hero rotating words, About biography,
                  section intros, and Contact copy.
                </p>
              </div>
              <ArrowRight
                size={16}
                className="shrink-0 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
              />
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}

export default function CmsOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-10 w-48 bg-white/5" />
          <div className="h-28 border border-white/10 bg-surface" />
        </div>
      }
    >
      <OverviewContent />
    </Suspense>
  );
}
