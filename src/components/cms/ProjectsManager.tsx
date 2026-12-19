"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type {
  CmsProjectRecord,
  FeaturedProjectMeta,
  SupportingProjectMeta,
} from "@/lib/content.type";
import {
  deleteProjectAction,
  duplicateProjectAction,
  reorderProjectAction,
  saveProjectAction,
  setFeaturedProjectAction,
  toggleProjectPublishAction,
} from "@/app/cms/actions";
import {
  hasIllustrationDisclaimer,
  hasUnsavedChanges,
  ILLUSTRATION_DISCLAIMER_LABEL,
  resolveIllustrationDisclaimer,
} from "@/lib/cms/quickWins";
import { CmsToast, type ToastState } from "./CmsToast";
import { R2ImageUploadButton } from "./R2ImageUploadButton";
import { useUnsavedGuard } from "./useUnsavedGuard";

type ProjectsManagerProps = {
  initialProjects: CmsProjectRecord[];
  r2UploadEnabled?: boolean;
};

type StatusFilter = "all" | "published" | "draft";

type ProjectFormState = {
  id?: string;
  slug: string;
  number: string;
  title: string;
  category: string;
  year: string;
  description: string;
  tagsText: string;
  href: string;
  image_url: string;
  media_url: string;
  featured: boolean;
  sort_order: number;
  is_published: boolean;
  featured_meta: FeaturedProjectMeta;
  supporting_meta: SupportingProjectMeta;
};

const INPUT_CLASS =
  "mt-1.5 block w-full border border-white/15 bg-ink px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-accent focus:outline-none";

const LABEL_CLASS = "block text-xs font-medium text-white/80";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function defaultFeaturedMeta(): FeaturedProjectMeta {
  return {
    featuredLabel: "Featured Project",
    linkLabel: "Visit live demo",
    heading: "",
    subheading: "",
    duration: "Flagship",
    specs: "Next.js • TypeScript • Tailwind",
    note: "",
    visual: {
      description: "Preview of the project.",
      transition: "Concept to Production",
      title: "FEATURED",
      titleAccent: "PROJECT",
      steps: ["Design", "Engineering", "Delivery"],
      category: "WEB APPLICATION",
      caption: "Selected flagship work",
    },
  };
}

function defaultSupportingMeta(): SupportingProjectMeta {
  return {
    brief: "",
    labels: {
      index: "Web application",
      action: "Selected project",
      artworkTop: "",
      artworkBottom: "",
      artworkDescription: "",
      artworkDisclaimer: "",
      link: "Visit website",
    },
  };
}

function createEmptyProjectForm(nextOrder: number): ProjectFormState {
  return {
    slug: "",
    number: String(nextOrder).padStart(2, "0"),
    title: "",
    category: "WEB APPLICATION",
    year: process.env.NEXT_PUBLIC_CURRENT_YEAR || "2026",
    description: "",
    tagsText: "Next.js, TypeScript, Tailwind CSS",
    href: "https://",
    image_url: "",
    media_url: "",
    featured: false,
    sort_order: nextOrder,
    is_published: false,
    featured_meta: defaultFeaturedMeta(),
    supporting_meta: defaultSupportingMeta(),
  };
}

function recordToFormState(record: CmsProjectRecord): ProjectFormState {
  const fMeta = record.featured_meta ?? defaultFeaturedMeta();
  const sMeta = record.supporting_meta ?? defaultSupportingMeta();

  return {
    id: record.id,
    slug: record.slug,
    number: record.number,
    title: record.title,
    category: record.category,
    year: record.year,
    description: record.description,
    tagsText: (record.tags ?? []).join(", "),
    href: record.href,
    image_url: record.image_url ?? "",
    media_url: record.media_url ?? "",
    featured: record.featured,
    sort_order: record.sort_order,
    is_published: record.is_published,
    featured_meta: {
      ...defaultFeaturedMeta(),
      ...fMeta,
      visual: {
        ...defaultFeaturedMeta().visual,
        ...(fMeta.visual ?? {}),
        steps:
          Array.isArray(fMeta.visual?.steps) && fMeta.visual.steps.length === 3
            ? fMeta.visual.steps
            : defaultFeaturedMeta().visual.steps,
      },
    },
    supporting_meta: {
      brief: sMeta.brief ?? "",
      labels: {
        ...defaultSupportingMeta().labels,
        ...(sMeta.labels ?? {}),
        artworkDisclaimer: sMeta.labels?.artworkDisclaimer ?? "",
      },
    },
  };
}

export function ProjectsManager({
  initialProjects,
  r2UploadEnabled = false,
}: ProjectsManagerProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(() =>
    createEmptyProjectForm(initialProjects.length + 1),
  );
  const [initialFormSnapshot, setInitialFormSnapshot] =
    useState<ProjectFormState>(() =>
      createEmptyProjectForm(initialProjects.length + 1),
    );
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<CmsProjectRecord | null>(
    null,
  );
  const [toast, setToast] = useState<ToastState>(null);
  const [isPending, startTransition] = useTransition();

  const isEditorDirty =
    editorOpen && hasUnsavedChanges(initialFormSnapshot, form);
  useUnsavedGuard(isEditorDirty);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return initialProjects.filter((project) => {
      if (filter === "published" && !project.is_published) return false;
      if (filter === "draft" && project.is_published) return false;
      if (!query) return true;
      return (
        project.title.toLowerCase().includes(query) ||
        project.category.toLowerCase().includes(query) ||
        project.slug.toLowerCase().includes(query) ||
        project.year.toLowerCase().includes(query)
      );
    });
  }, [initialProjects, search, filter]);

  const openCreateModal = () => {
    const nextForm = createEmptyProjectForm(initialProjects.length + 1);
    setForm(nextForm);
    setInitialFormSnapshot(nextForm);
    setConfirmDiscard(false);
    setSlugTouched(false);
    setPreviewFailed(false);
    setFieldErrors({});
    setEditorOpen(true);
  };

  const openEditModal = (record: CmsProjectRecord) => {
    const nextForm = recordToFormState(record);
    setForm(nextForm);
    setInitialFormSnapshot(nextForm);
    setConfirmDiscard(false);
    setSlugTouched(true);
    setPreviewFailed(false);
    setFieldErrors({});
    setEditorOpen(true);
  };

  const requestCloseEditor = () => {
    if (isEditorDirty) {
      setConfirmDiscard(true);
      return;
    }
    setConfirmDiscard(false);
    setEditorOpen(false);
  };

  const handleConfirmDiscard = () => {
    setConfirmDiscard(false);
    setEditorOpen(false);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    setFieldErrors({});

    const tags = form.tagsText
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const payload = {
      id: form.id,
      slug: form.slug.trim(),
      number: form.number.trim(),
      title: form.title.trim(),
      category: form.category.trim(),
      year: form.year.trim(),
      description: form.description.trim(),
      tags,
      href: form.href.trim(),
      image_url: form.image_url.trim() || null,
      media_url: form.media_url.trim() || null,
      featured: form.featured,
      sort_order: Number(form.sort_order) || 0,
      is_published: form.is_published,
      featured_meta: form.featured ? form.featured_meta : null,
      supporting_meta: !form.featured ? form.supporting_meta : null,
    };

    startTransition(async () => {
      const result = await saveProjectAction(payload);
      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setToast({
          tone: "error",
          message: result.error ?? "Failed to save project.",
        });
        return;
      }

      setConfirmDiscard(false);
      setEditorOpen(false);
      router.refresh();
      setToast({
        tone: "success",
        message: form.id
          ? "Project updated and site cache refreshed."
          : "Project created and site cache refreshed.",
      });
    });
  };

  const handleTogglePublish = (project: CmsProjectRecord) => {
    startTransition(async () => {
      const result = await toggleProjectPublishAction(
        project.id,
        !project.is_published,
      );
      if (!result.ok) {
        setToast({ tone: "error", message: result.error ?? "Update failed." });
        return;
      }
      router.refresh();
      setToast({
        tone: "success",
        message: project.is_published
          ? `${project.title} moved to Draft.`
          : `${project.title} published live.`,
      });
    });
  };

  const handleSetFeatured = (project: CmsProjectRecord) => {
    startTransition(async () => {
      const result = await setFeaturedProjectAction(project.id);
      if (!result.ok) {
        setToast({ tone: "error", message: result.error ?? "Update failed." });
        return;
      }
      router.refresh();
      setToast({
        tone: "success",
        message: `${project.title} is now the featured flagship project.`,
      });
    });
  };

  const handleReorder = (id: string, direction: "up" | "down") => {
    startTransition(async () => {
      const result = await reorderProjectAction(id, direction);
      if (!result.ok) {
        setToast({ tone: "error", message: result.error ?? "Reorder failed." });
        return;
      }
      router.refresh();
    });
  };

  const handleDuplicate = (project: CmsProjectRecord) => {
    startTransition(async () => {
      const result = await duplicateProjectAction(project.id);
      if (!result.ok) {
        setToast({
          tone: "error",
          message: result.error ?? "Duplicate failed.",
        });
        return;
      }
      router.refresh();
      setToast({
        tone: "success",
        message: `"${result.data?.title ?? `${project.title} (Copy)`}" created as Draft.`,
      });
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    startTransition(async () => {
      const result = await deleteProjectAction(target.id);
      if (!result.ok) {
        setToast({ tone: "error", message: result.error ?? "Delete failed." });
        return;
      }
      setDeleteTarget(null);
      router.refresh();
      setToast({ tone: "success", message: `${target.title} deleted.` });
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            Projects
          </h1>
          <p className="mt-1.5 text-sm text-white/60">
            Manage featured flagship and supporting index work displayed on the
            portfolio.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 bg-accent px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-accent-hover whitespace-nowrap"
        >
          <Plus size={16} aria-hidden="true" />
          <span>New Project</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-white/40"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            aria-label="Search projects"
            className="block min-h-10 w-full border border-white/15 bg-surface pl-9 pr-3 text-sm text-white placeholder:text-white/35 focus:border-accent focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Filter projects by status"
          className="inline-flex border border-white/10 bg-surface p-1"
        >
          {(["all", "published", "draft"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`min-h-8 cursor-pointer px-3 text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                filter === status
                  ? "bg-white/10 text-white"
                  : "text-white/55 hover:text-white"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Table / List */}
      {initialProjects.length === 0 ? (
        <div className="border border-white/10 bg-surface px-6 py-16 text-center">
          <p className="text-base font-medium text-white">No projects yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/55">
            Run the seed SQL or create your first project entry to populate the
            Selected Work section.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-6 inline-flex min-h-10 cursor-pointer items-center gap-2 bg-accent px-4 py-2 text-sm font-semibold text-ink hover:bg-accent-hover"
          >
            <Plus size={15} />
            <span>Create First Project</span>
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="border border-white/10 bg-surface px-6 py-12 text-center">
          <p className="text-sm text-white/65">
            No projects match your current filter.
          </p>
        </div>
      ) : (
        <div className="border border-white/10 bg-surface">
          <div className="hidden grid-cols-[56px_minmax(0,1.6fr)_130px_130px_220px] items-center gap-4 border-b border-white/10 px-4 py-3 font-mono text-[11px] text-white/45 md:grid">
            <span>No.</span>
            <span>Project</span>
            <span>Role</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>

          <ul className="divide-y divide-white/10">
            {filteredProjects.map((project, index) => (
              <li
                key={project.id}
                className="grid grid-cols-1 items-center gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.02] md:grid-cols-[56px_minmax(0,1.6fr)_130px_130px_220px] md:gap-4"
              >
                <span className="font-mono text-xs tabular-nums text-white/50">
                  {project.number}
                </span>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {project.title}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-white/50">
                    <span>{project.category}</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span className="tabular-nums">{project.year}</span>
                  </p>
                </div>

                <div className="text-xs">
                  {project.featured ? (
                    <span className="font-medium text-accent">
                      Featured flagship
                    </span>
                  ) : (
                    <span className="text-white/55">Supporting index</span>
                  )}
                </div>

                <div className="text-xs">
                  <span
                    className={
                      project.is_published
                        ? "text-emerald-400"
                        : "text-amber-400"
                    }
                  >
                    {project.is_published ? "Published" : "Draft"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-start gap-1 md:justify-end">
                  <button
                    type="button"
                    disabled={isPending || index === 0}
                    onClick={() => handleReorder(project.id, "up")}
                    aria-label={`Move ${project.title} up`}
                    className="grid size-8 cursor-pointer place-items-center text-white/50 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={isPending || index === filteredProjects.length - 1}
                    onClick={() => handleReorder(project.id, "down")}
                    aria-label={`Move ${project.title} down`}
                    className="grid size-8 cursor-pointer place-items-center text-white/50 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
                  >
                    <ArrowDown size={14} />
                  </button>
                  {!project.featured && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSetFeatured(project)}
                      aria-label={`Set ${project.title} as featured`}
                      title="Set as Featured"
                      className="grid size-8 cursor-pointer place-items-center text-white/50 transition-colors hover:bg-white/5 hover:text-accent disabled:opacity-35"
                    >
                      <Star size={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleTogglePublish(project)}
                    aria-label={
                      project.is_published
                        ? `Unpublish ${project.title}`
                        : `Publish ${project.title}`
                    }
                    title={project.is_published ? "Move to Draft" : "Publish"}
                    className="grid size-8 cursor-pointer place-items-center text-white/55 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-35"
                  >
                    {project.is_published ? (
                      <EyeOff size={14} />
                    ) : (
                      <Eye size={14} />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDuplicate(project)}
                    aria-label={`Duplicate ${project.title}`}
                    title="Duplicate as Draft"
                    className="grid size-8 cursor-pointer place-items-center text-white/55 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-35"
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => openEditModal(project)}
                    aria-label={`Edit ${project.title}`}
                    title="Edit"
                    className="grid size-8 cursor-pointer place-items-center text-white/65 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-35"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setDeleteTarget(project)}
                    aria-label={`Delete ${project.title}`}
                    title="Delete"
                    className="grid size-8 cursor-pointer place-items-center text-white/50 transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-35"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Project Editor Drawer/Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-editor-title"
        >
          <div className="flex h-full w-full max-w-2xl flex-col border-l border-white/15 bg-surface text-white">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div className="flex min-w-0 items-baseline gap-3">
                <h2
                  id="project-editor-title"
                  className="truncate font-display text-xl font-bold tracking-tight"
                >
                  {form.id ? `Edit ${form.title}` : "New Project"}
                </h2>
                {isEditorDirty && (
                  <span className="shrink-0 text-xs font-medium text-amber-400">
                    Unsaved changes
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={requestCloseEditor}
                aria-label="Close editor"
                className="grid size-9 shrink-0 cursor-pointer place-items-center text-white/55 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <div
                data-lenis-prevent
                className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-6 py-6"
              >
                {/* Core Fields */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="proj-number" className={LABEL_CLASS}>
                      Index No.
                    </label>
                    <input
                      id="proj-number"
                      value={form.number}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, number: e.target.value }))
                      }
                      className={`${INPUT_CLASS} font-mono tabular-nums`}
                    />
                  </div>
                  <div>
                    <label htmlFor="proj-year" className={LABEL_CLASS}>
                      Year
                    </label>
                    <input
                      id="proj-year"
                      value={form.year}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, year: e.target.value }))
                      }
                      className={`${INPUT_CLASS} font-mono tabular-nums`}
                    />
                  </div>
                  <div>
                    <label htmlFor="proj-order" className={LABEL_CLASS}>
                      Sort Order
                    </label>
                    <input
                      id="proj-order"
                      type="number"
                      min={0}
                      value={form.sort_order}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          sort_order: Number(e.target.value) || 0,
                        }))
                      }
                      className={`${INPUT_CLASS} font-mono tabular-nums`}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="proj-title" className={LABEL_CLASS}>
                      Project Title
                    </label>
                    <input
                      id="proj-title"
                      required
                      value={form.title}
                      onChange={(e) => {
                        const nextTitle = e.target.value;
                        setForm((p) => ({
                          ...p,
                          title: nextTitle,
                          slug: slugTouched ? p.slug : slugify(nextTitle),
                        }));
                      }}
                      className={INPUT_CLASS}
                    />
                    {fieldErrors.title && (
                      <p className="mt-1 text-xs text-red-400">
                        {fieldErrors.title}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="proj-slug" className={LABEL_CLASS}>
                      Slug
                    </label>
                    <input
                      id="proj-slug"
                      required
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm((p) => ({
                          ...p,
                          slug: slugify(e.target.value),
                        }));
                      }}
                      placeholder="kestrel-build"
                      className={`${INPUT_CLASS} font-mono text-xs`}
                    />
                    {fieldErrors.slug && (
                      <p className="mt-1 text-xs text-red-400">
                        {fieldErrors.slug}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="proj-category" className={LABEL_CLASS}>
                      Category
                    </label>
                    <input
                      id="proj-category"
                      required
                      value={form.category}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, category: e.target.value }))
                      }
                      placeholder="WEB APPLICATION"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="proj-href" className={LABEL_CLASS}>
                      Live / Repository URL
                    </label>
                    <input
                      id="proj-href"
                      required
                      value={form.href}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, href: e.target.value }))
                      }
                      placeholder="https://example.rushday.dev/"
                      className={`${INPUT_CLASS} font-mono text-xs`}
                    />
                    {fieldErrors.href && (
                      <p className="mt-1 text-xs text-red-400">
                        {fieldErrors.href}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="proj-desc" className={LABEL_CLASS}>
                    Description
                  </label>
                  <textarea
                    id="proj-desc"
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, description: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="proj-tags" className={LABEL_CLASS}>
                    Tags (comma-separated)
                  </label>
                  <input
                    id="proj-tags"
                    required
                    value={form.tagsText}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, tagsText: e.target.value }))
                    }
                    placeholder="Next.js, TypeScript, Tailwind CSS"
                    className={INPUT_CLASS}
                  />
                  {fieldErrors.tags && (
                    <p className="mt-1 text-xs text-red-400">
                      {fieldErrors.tags}
                    </p>
                  )}
                </div>

                {/* Media URLs (R2) */}
                <div className="grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-[1fr_140px]">
                  <div className="space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label htmlFor="proj-image" className={LABEL_CLASS}>
                          Thumbnail Image URL (Cloudflare R2 or /path)
                        </label>
                        <R2ImageUploadButton
                          enabled={r2UploadEnabled}
                          folder="projects"
                          slugHint={form.slug || form.title}
                          onUploaded={(url) => {
                            setPreviewFailed(false);
                            setForm((p) => ({ ...p, image_url: url }));
                            setToast({
                              tone: "success",
                              message:
                                "Thumbnail uploaded to R2. Remember to save project.",
                            });
                          }}
                          onError={(message) =>
                            setToast({ tone: "error", message })
                          }
                        />
                      </div>
                      <input
                        id="proj-image"
                        value={form.image_url}
                        onChange={(e) => {
                          setPreviewFailed(false);
                          setForm((p) => ({ ...p, image_url: e.target.value }));
                        }}
                        placeholder="https://assets.rushday.dev/projects/cover.avif"
                        className={`${INPUT_CLASS} font-mono text-xs`}
                      />
                      {fieldErrors.image_url && (
                        <p className="mt-1 text-xs text-red-400">
                          {fieldErrors.image_url}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="proj-media" className={LABEL_CLASS}>
                        Optional Video URL (MP4 showreel)
                      </label>
                      <input
                        id="proj-media"
                        value={form.media_url}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, media_url: e.target.value }))
                        }
                        placeholder="https://assets.rushday.dev/projects/showreel.mp4"
                        className={`${INPUT_CLASS} font-mono text-xs`}
                      />
                      {fieldErrors.media_url && (
                        <p className="mt-1 text-xs text-red-400">
                          {fieldErrors.media_url}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="relative flex h-32 w-full items-center justify-center overflow-hidden border border-white/10 bg-ink">
                    {form.image_url && !previewFailed ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={form.image_url}
                          alt="Thumbnail preview"
                          referrerPolicy="no-referrer"
                          onError={() => setPreviewFailed(true)}
                          className="h-full w-full object-cover"
                        />
                        {!form.featured &&
                          hasIllustrationDisclaimer(
                            form.supporting_meta.labels.artworkDisclaimer,
                          ) && (
                            <span className="pointer-events-none absolute bottom-1.5 left-1.5 border border-white/15 bg-ink/80 px-1.5 py-0.5 font-mono text-[8px] tracking-[0.08em] text-white/85 uppercase backdrop-blur-sm">
                              {ILLUSTRATION_DISCLAIMER_LABEL}
                            </span>
                          )}
                      </>
                    ) : (
                      <span className="px-2 text-center font-mono text-[10px] text-white/40">
                        No image
                      </span>
                    )}
                  </div>
                </div>

                {/* Publish, Featured & Thumbnail Disclaimer Switches */}
                <div className="flex flex-wrap gap-6 border-t border-white/10 pt-5">
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-white/85">
                    <input
                      type="checkbox"
                      checked={form.is_published}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          is_published: e.target.checked,
                        }))
                      }
                      className="size-4 accent-accent"
                    />
                    <span>Published on rushday.dev</span>
                  </label>

                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-white/85">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, featured: e.target.checked }))
                      }
                      className="size-4 accent-accent"
                    />
                    <span>Featured flagship project (replaces current)</span>
                  </label>

                  {!form.featured && (
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-white/85">
                      <input
                        type="checkbox"
                        checked={hasIllustrationDisclaimer(
                          form.supporting_meta.labels.artworkDisclaimer,
                        )}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            supporting_meta: {
                              ...p.supporting_meta,
                              labels: {
                                ...p.supporting_meta.labels,
                                artworkDisclaimer:
                                  resolveIllustrationDisclaimer(
                                    e.target.checked,
                                  ),
                              },
                            },
                          }))
                        }
                        className="size-4 accent-accent"
                      />
                      <span>
                        Illustration thumbnail (show &ldquo;Illustration only&rdquo;
                        badge)
                      </span>
                    </label>
                  )}
                </div>

                {/* Conditional Role Metadata */}
                {form.featured ? (
                  <div className="space-y-4 border-t border-white/10 pt-5">
                    <p className="font-mono text-xs text-accent">
                      Featured Display Details
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="fm-heading" className={LABEL_CLASS}>
                          Display Heading
                        </label>
                        <input
                          id="fm-heading"
                          value={form.featured_meta.heading}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              featured_meta: {
                                ...p.featured_meta,
                                heading: e.target.value,
                              },
                            }))
                          }
                          placeholder="Kestrel"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="fm-subheading" className={LABEL_CLASS}>
                          Accent Subheading
                        </label>
                        <input
                          id="fm-subheading"
                          value={form.featured_meta.subheading}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              featured_meta: {
                                ...p.featured_meta,
                                subheading: e.target.value,
                              },
                            }))
                          }
                          placeholder="Build."
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="fm-label" className={LABEL_CLASS}>
                          Featured Label
                        </label>
                        <input
                          id="fm-label"
                          value={form.featured_meta.featuredLabel}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              featured_meta: {
                                ...p.featured_meta,
                                featuredLabel: e.target.value,
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="fm-link-label" className={LABEL_CLASS}>
                          Link Label
                        </label>
                        <input
                          id="fm-link-label"
                          value={form.featured_meta.linkLabel}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              featured_meta: {
                                ...p.featured_meta,
                                linkLabel: e.target.value,
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="fm-duration" className={LABEL_CLASS}>
                          Sample Output / Format Label
                        </label>
                        <input
                          id="fm-duration"
                          value={form.featured_meta.duration}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              featured_meta: {
                                ...p.featured_meta,
                                duration: e.target.value,
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="fm-specs" className={LABEL_CLASS}>
                          Specs Summary
                        </label>
                        <input
                          id="fm-specs"
                          value={form.featured_meta.specs}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              featured_meta: {
                                ...p.featured_meta,
                                specs: e.target.value,
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="fm-note" className={LABEL_CLASS}>
                        Editorial Footnote
                      </label>
                      <textarea
                        id="fm-note"
                        rows={2}
                        value={form.featured_meta.note}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            featured_meta: {
                              ...p.featured_meta,
                              note: e.target.value,
                            },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="fm-vtitle" className={LABEL_CLASS}>
                          Visual Card Title
                        </label>
                        <input
                          id="fm-vtitle"
                          value={form.featured_meta.visual.title}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              featured_meta: {
                                ...p.featured_meta,
                                visual: {
                                  ...p.featured_meta.visual,
                                  title: e.target.value,
                                },
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="fm-vaccent" className={LABEL_CLASS}>
                          Visual Card Accent
                        </label>
                        <input
                          id="fm-vaccent"
                          value={form.featured_meta.visual.titleAccent}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              featured_meta: {
                                ...p.featured_meta,
                                visual: {
                                  ...p.featured_meta.visual,
                                  titleAccent: e.target.value,
                                },
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="fm-vcat" className={LABEL_CLASS}>
                          Visual Category
                        </label>
                        <input
                          id="fm-vcat"
                          value={form.featured_meta.visual.category}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              featured_meta: {
                                ...p.featured_meta,
                                visual: {
                                  ...p.featured_meta.visual,
                                  category: e.target.value,
                                },
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="fm-vcaption" className={LABEL_CLASS}>
                          Visual Caption
                        </label>
                        <input
                          id="fm-vcaption"
                          value={form.featured_meta.visual.caption}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              featured_meta: {
                                ...p.featured_meta,
                                visual: {
                                  ...p.featured_meta.visual,
                                  caption: e.target.value,
                                },
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 border-t border-white/10 pt-5">
                    <p className="font-mono text-xs text-white/60">
                      Supporting Index Details
                    </p>
                    <div>
                      <label htmlFor="sm-brief" className={LABEL_CLASS}>
                        Expanded Project Brief
                      </label>
                      <textarea
                        id="sm-brief"
                        rows={3}
                        value={form.supporting_meta.brief}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            supporting_meta: {
                              ...p.supporting_meta,
                              brief: e.target.value,
                            },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="sm-index" className={LABEL_CLASS}>
                          Index Label
                        </label>
                        <input
                          id="sm-index"
                          value={form.supporting_meta.labels.index}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              supporting_meta: {
                                ...p.supporting_meta,
                                labels: {
                                  ...p.supporting_meta.labels,
                                  index: e.target.value,
                                },
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="sm-action" className={LABEL_CLASS}>
                          Action Subtitle
                        </label>
                        <input
                          id="sm-action"
                          value={form.supporting_meta.labels.action}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              supporting_meta: {
                                ...p.supporting_meta,
                                labels: {
                                  ...p.supporting_meta.labels,
                                  action: e.target.value,
                                },
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="sm-art-top" className={LABEL_CLASS}>
                          Artwork Top Label
                        </label>
                        <input
                          id="sm-art-top"
                          value={form.supporting_meta.labels.artworkTop}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              supporting_meta: {
                                ...p.supporting_meta,
                                labels: {
                                  ...p.supporting_meta.labels,
                                  artworkTop: e.target.value,
                                },
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="sm-art-bottom" className={LABEL_CLASS}>
                          Artwork Bottom Label
                        </label>
                        <input
                          id="sm-art-bottom"
                          value={form.supporting_meta.labels.artworkBottom}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              supporting_meta: {
                                ...p.supporting_meta,
                                labels: {
                                  ...p.supporting_meta.labels,
                                  artworkBottom: e.target.value,
                                },
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="sm-link" className={LABEL_CLASS}>
                          Link Text
                        </label>
                        <input
                          id="sm-link"
                          value={form.supporting_meta.labels.link}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              supporting_meta: {
                                ...p.supporting_meta,
                                labels: {
                                  ...p.supporting_meta.labels,
                                  link: e.target.value,
                                },
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="sm-art-desc" className={LABEL_CLASS}>
                        Artwork Alt Description
                      </label>
                      <input
                        id="sm-art-desc"
                        value={form.supporting_meta.labels.artworkDescription}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            supporting_meta: {
                              ...p.supporting_meta,
                              labels: {
                                ...p.supporting_meta.labels,
                                artworkDescription: e.target.value,
                              },
                            },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
                {confirmDiscard ? (
                  <>
                    <p className="text-sm text-amber-400">
                      Discard unsaved changes?
                    </p>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setConfirmDiscard(false)}
                        className="min-h-10 cursor-pointer border border-white/15 px-4 text-sm text-white/75 transition-colors hover:border-white/30 hover:text-white"
                      >
                        Keep editing
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmDiscard}
                        className="min-h-10 cursor-pointer bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-500"
                      >
                        Discard
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex w-full items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={requestCloseEditor}
                      className="min-h-10 cursor-pointer border border-white/15 px-4 text-sm text-white/75 transition-colors hover:border-white/30 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="min-h-10 cursor-pointer bg-accent px-5 text-sm font-semibold text-ink transition-colors hover:bg-accent-hover disabled:opacity-50"
                    >
                      {isPending ? "Saving..." : "Save Project"}
                    </button>
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-project-title"
        >
          <div className="w-full max-w-md border border-white/15 bg-surface p-6 text-white">
            <h2
              id="delete-project-title"
              className="font-display text-xl font-bold"
            >
              Delete project?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/65">
              This will permanently remove{" "}
              <strong className="text-white">{deleteTarget.title}</strong> from
              Supabase and update the live portfolio immediately.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-10 cursor-pointer border border-white/15 px-4 text-sm text-white/75 hover:border-white/30 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmDelete}
                className="min-h-10 cursor-pointer bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50"
              >
                {isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <CmsToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
