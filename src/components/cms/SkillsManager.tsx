"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { CmsSkillRecord } from "@/lib/content.type";
import {
  deleteSkillAction,
  reorderSkillAction,
  saveSkillAction,
  toggleSkillPublishAction,
} from "@/app/cms/actions";
import { hasUnsavedChanges } from "@/lib/cms/quickWins";
import { CmsToast, type ToastState } from "./CmsToast";
import { useUnsavedGuard } from "./useUnsavedGuard";

type SkillsManagerProps = {
  initialSkills: CmsSkillRecord[];
};

type SkillFormState = {
  id?: string;
  slug: string;
  number: string;
  group_name: string;
  items: string;
  summary: string;
  sort_order: number;
  is_published: boolean;
};

const INPUT_CLASS =
  "mt-1.5 block w-full border border-white/15 bg-ink px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-accent focus:outline-none";

const LABEL_CLASS = "block text-xs font-medium text-white/80";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function emptySkillForm(nextOrder: number): SkillFormState {
  return {
    slug: "",
    number: String(nextOrder).padStart(2, "0"),
    group_name: "",
    items: "",
    summary: "",
    sort_order: nextOrder,
    is_published: true,
  };
}

export function SkillsManager({ initialSkills }: SkillsManagerProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState<SkillFormState>(() =>
    emptySkillForm(initialSkills.length + 1),
  );
  const [initialFormSnapshot, setInitialFormSnapshot] =
    useState<SkillFormState>(() => emptySkillForm(initialSkills.length + 1));
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<CmsSkillRecord | null>(null);
  const [toast, setToast] = useState<ToastState>(null);
  const [isPending, startTransition] = useTransition();

  const isEditorDirty =
    editorOpen && hasUnsavedChanges(initialFormSnapshot, form);
  useUnsavedGuard(isEditorDirty);

  const filteredSkills = useMemo(() => {
    const query = search.trim().toLowerCase();
    return initialSkills.filter((skill) => {
      if (filter === "published" && !skill.is_published) return false;
      if (filter === "draft" && skill.is_published) return false;
      if (!query) return true;
      return (
        skill.group_name.toLowerCase().includes(query) ||
        skill.items.toLowerCase().includes(query) ||
        skill.summary.toLowerCase().includes(query)
      );
    });
  }, [initialSkills, search, filter]);

  const openCreate = () => {
    const nextForm = emptySkillForm(initialSkills.length + 1);
    setForm(nextForm);
    setInitialFormSnapshot(nextForm);
    setConfirmDiscard(false);
    setSlugTouched(false);
    setFieldErrors({});
    setEditorOpen(true);
  };

  const openEdit = (skill: CmsSkillRecord) => {
    const nextForm: SkillFormState = {
      id: skill.id,
      slug: skill.slug,
      number: skill.number,
      group_name: skill.group_name,
      items: skill.items,
      summary: skill.summary,
      sort_order: skill.sort_order,
      is_published: skill.is_published,
    };
    setForm(nextForm);
    setInitialFormSnapshot(nextForm);
    setConfirmDiscard(false);
    setSlugTouched(true);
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
    startTransition(async () => {
      const result = await saveSkillAction({
        ...form,
        sort_order: Number(form.sort_order) || 0,
      });
      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setToast({
          tone: "error",
          message: result.error ?? "Failed to save capability.",
        });
        return;
      }
      setConfirmDiscard(false);
      setEditorOpen(false);
      router.refresh();
      setToast({
        tone: "success",
        message: form.id
          ? "Capability updated and published."
          : "Capability added and published.",
      });
    });
  };

  const handleTogglePublish = (skill: CmsSkillRecord) => {
    startTransition(async () => {
      const result = await toggleSkillPublishAction(
        skill.id,
        !skill.is_published,
      );
      if (!result.ok) {
        setToast({ tone: "error", message: result.error ?? "Update failed." });
        return;
      }
      router.refresh();
      setToast({
        tone: "success",
        message: skill.is_published
          ? `${skill.group_name} hidden as Draft.`
          : `${skill.group_name} published live.`,
      });
    });
  };

  const handleReorder = (id: string, direction: "up" | "down") => {
    startTransition(async () => {
      const result = await reorderSkillAction(id, direction);
      if (!result.ok) {
        setToast({ tone: "error", message: result.error ?? "Reorder failed." });
        return;
      }
      router.refresh();
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    startTransition(async () => {
      const result = await deleteSkillAction(target.id);
      if (!result.ok) {
        setToast({ tone: "error", message: result.error ?? "Delete failed." });
        return;
      }
      setDeleteTarget(null);
      router.refresh();
      setToast({ tone: "success", message: `${target.group_name} deleted.` });
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            Capabilities
          </h1>
          <p className="mt-1.5 text-sm text-white/60">
            Organize skill groups, tool stacks, and summaries shown in the
            Capabilities section.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 bg-accent px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-accent-hover whitespace-nowrap"
        >
          <Plus size={16} aria-hidden="true" />
          <span>New Capability</span>
        </button>
      </div>

      {/* Filter Toolbar */}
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
            placeholder="Search capabilities..."
            aria-label="Search capabilities"
            className="block min-h-10 w-full border border-white/15 bg-surface pl-9 pr-3 text-sm text-white placeholder:text-white/35 focus:border-accent focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Filter capabilities by status"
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

      {/* Skills List */}
      {initialSkills.length === 0 ? (
        <div className="border border-white/10 bg-surface px-6 py-16 text-center">
          <p className="text-base font-medium text-white">
            No capabilities configured yet
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/55">
            Add your first skill group to populate the Capabilities list on
            rushday.dev.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-6 inline-flex min-h-10 cursor-pointer items-center gap-2 bg-accent px-4 py-2 text-sm font-semibold text-ink hover:bg-accent-hover"
          >
            <Plus size={15} />
            <span>Add First Capability</span>
          </button>
        </div>
      ) : filteredSkills.length === 0 ? (
        <div className="border border-white/10 bg-surface px-6 py-12 text-center">
          <p className="text-sm text-white/65">
            No capabilities match your current filter.
          </p>
        </div>
      ) : (
        <div className="border border-white/10 bg-surface">
          <div className="hidden grid-cols-[56px_minmax(0,1.4fr)_110px_165px] items-center gap-4 border-b border-white/10 px-4 py-3 font-mono text-[11px] text-white/45 md:grid">
            <span>No.</span>
            <span>Capability & Stack</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>
          <ul className="divide-y divide-white/10">
            {filteredSkills.map((skill, index) => (
              <li
                key={skill.id}
                className="grid grid-cols-1 items-center gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.02] md:grid-cols-[56px_minmax(0,1.4fr)_110px_165px] md:gap-4"
              >
                <span className="font-mono text-xs tabular-nums text-white/50">
                  {skill.number}
                </span>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">
                    {skill.group_name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-white/55">
                    {skill.items}
                  </p>
                </div>

                <div className="text-xs">
                  <span
                    className={
                      skill.is_published ? "text-emerald-400" : "text-amber-400"
                    }
                  >
                    {skill.is_published ? "Published" : "Draft"}
                  </span>
                </div>

                <div className="flex items-center justify-start gap-1 md:justify-end">
                  <button
                    type="button"
                    disabled={isPending || index === 0}
                    onClick={() => handleReorder(skill.id, "up")}
                    aria-label={`Move ${skill.group_name} up`}
                    className="grid size-8 cursor-pointer place-items-center text-white/50 hover:bg-white/5 hover:text-white disabled:opacity-25"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={isPending || index === filteredSkills.length - 1}
                    onClick={() => handleReorder(skill.id, "down")}
                    aria-label={`Move ${skill.group_name} down`}
                    className="grid size-8 cursor-pointer place-items-center text-white/50 hover:bg-white/5 hover:text-white disabled:opacity-25"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleTogglePublish(skill)}
                    aria-label={
                      skill.is_published
                        ? `Hide ${skill.group_name}`
                        : `Publish ${skill.group_name}`
                    }
                    className="grid size-8 cursor-pointer place-items-center text-white/55 hover:bg-white/5 hover:text-white disabled:opacity-35"
                  >
                    {skill.is_published ? (
                      <EyeOff size={14} />
                    ) : (
                      <Eye size={14} />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => openEdit(skill)}
                    aria-label={`Edit ${skill.group_name}`}
                    className="grid size-8 cursor-pointer place-items-center text-white/65 hover:bg-white/5 hover:text-white disabled:opacity-35"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setDeleteTarget(skill)}
                    aria-label={`Delete ${skill.group_name}`}
                    className="grid size-8 cursor-pointer place-items-center text-white/50 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-35"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Editor Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="skill-editor-title"
        >
          <div className="flex max-h-[90vh] w-full max-w-lg flex-col border border-white/15 bg-surface text-white">
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div className="flex min-w-0 items-baseline gap-3">
                <h2
                  id="skill-editor-title"
                  className="truncate font-display text-xl font-bold"
                >
                  {form.id ? `Edit ${form.group_name}` : "New Capability"}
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
                className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-6"
              >
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="skill-num" className={LABEL_CLASS}>
                    Index No.
                  </label>
                  <input
                    id="skill-num"
                    required
                    value={form.number}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, number: e.target.value }))
                    }
                    className={`${INPUT_CLASS} font-mono tabular-nums`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="skill-group" className={LABEL_CLASS}>
                    Group Name
                  </label>
                  <input
                    id="skill-group"
                    required
                    value={form.group_name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setForm((p) => ({
                        ...p,
                        group_name: nextName,
                        slug: slugTouched ? p.slug : slugify(nextName),
                      }));
                    }}
                    placeholder="Develop"
                    className={INPUT_CLASS}
                  />
                  {fieldErrors.group_name && (
                    <p className="mt-1 text-xs text-red-400">
                      {fieldErrors.group_name}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="skill-slug" className={LABEL_CLASS}>
                    Slug / Icon Key
                  </label>
                  <input
                    id="skill-slug"
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((p) => ({ ...p, slug: slugify(e.target.value) }));
                    }}
                    placeholder="develop"
                    className={`${INPUT_CLASS} font-mono text-xs`}
                  />
                  {fieldErrors.slug && (
                    <p className="mt-1 text-xs text-red-400">
                      {fieldErrors.slug}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="skill-order" className={LABEL_CLASS}>
                    Sort Order
                  </label>
                  <input
                    id="skill-order"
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

              <div>
                <label htmlFor="skill-items" className={LABEL_CLASS}>
                  Tools & Technologies
                </label>
                <input
                  id="skill-items"
                  required
                  value={form.items}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, items: e.target.value }))
                  }
                  placeholder="React · Next.js App Router · TypeScript · Tailwind CSS"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="skill-summary" className={LABEL_CLASS}>
                  Summary
                </label>
                <textarea
                  id="skill-summary"
                  required
                  rows={3}
                  value={form.summary}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, summary: e.target.value }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-white/85">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, is_published: e.target.checked }))
                  }
                  className="size-4 accent-accent"
                />
                <span>Published on rushday.dev</span>
              </label>

              </div>

              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
                {confirmDiscard ? (
                  <>
                    <p className="text-sm text-amber-400">
                      Discard unsaved changes?
                    </p>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setConfirmDiscard(false)}
                        className="min-h-10 cursor-pointer border border-white/15 px-4 text-sm text-white/75 hover:border-white/30 hover:text-white"
                      >
                        Keep editing
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmDiscard}
                        className="min-h-10 cursor-pointer bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-500"
                      >
                        Discard
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex w-full justify-end gap-3">
                    <button
                      type="button"
                      onClick={requestCloseEditor}
                      className="min-h-10 cursor-pointer border border-white/15 px-4 text-sm text-white/75 hover:border-white/30 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="min-h-10 cursor-pointer bg-accent px-5 text-sm font-semibold text-ink hover:bg-accent-hover disabled:opacity-50"
                    >
                      {isPending ? "Saving..." : "Save Capability"}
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
          aria-labelledby="delete-skill-title"
        >
          <div className="w-full max-w-md border border-white/15 bg-surface p-6 text-white">
            <h2
              id="delete-skill-title"
              className="font-display text-xl font-bold"
            >
              Delete capability?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/65">
              This will permanently remove{" "}
              <strong className="text-white">{deleteTarget.group_name}</strong>{" "}
              from Supabase and update the live portfolio immediately.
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
