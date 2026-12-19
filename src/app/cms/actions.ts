"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  CMS_CACHE_TAGS,
  getCmsProjects,
  getCmsSiteSettings,
  getCmsSkills,
} from "@/lib/content-repository";
import {
  buildCmsBackupPayload,
  buildDuplicatedProjectPayload,
  getBackupFilename,
  serializeCmsBackup,
} from "@/lib/cms/quickWins";
import {
  formatZodErrors,
  loginSchema,
  projectInputSchema,
  siteSettingsSchema,
  skillInputSchema,
} from "@/lib/cms/validation";
import type { CmsProjectRecord } from "@/lib/content.type";
import { siteUrl } from "@/lib/site";
import { getCmsOwnerUserId } from "@/lib/supabase/config";
import {
  createServerSupabaseClient,
  isCurrentRequestOnCmsHost,
  requireCmsOwner,
  verifyCloudflareAccessAssertion,
} from "@/lib/supabase/server";

export type ActionResult<T = null> = {
  ok: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string>;
};

const uuidSchema = z.string().uuid("Invalid identifier.");

// ============================================================================
// Authentication Actions
// ============================================================================

export async function loginAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  if (!(await isCurrentRequestOnCmsHost())) {
    return {
      ok: false,
      error: "Authentication is not available on this host.",
    };
  }

  const cfCheck = await verifyCloudflareAccessAssertion();
  if (!cfCheck.ok) {
    return {
      ok: false,
      error: "Access denied by edge verification.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      error:
        "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const ownerId = getCmsOwnerUserId();
  if (!ownerId) {
    return {
      ok: false,
      error: "CMS_OWNER_USER_ID is not configured on the server.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    const formatted = formatZodErrors(parsed.error);
    return {
      ok: false,
      error: formatted.message,
      fieldErrors: formatted.fieldErrors,
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      error: "Invalid email or password.",
    };
  }

  if (data.user.id !== ownerId) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: "Invalid email or password.",
    };
  }

  redirect("/");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/login");
}

// ============================================================================
// Site Settings (Profile, Hero, About, Work Intro, Skills Intro, Contact)
// ============================================================================

export async function updateSiteSettingsAction(
  payload: unknown,
): Promise<ActionResult<{ updatedAt: string }>> {
  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    return { ok: false, error: auth.message };
  }

  const parsed = siteSettingsSchema.safeParse(payload);
  if (!parsed.success) {
    const formatted = formatZodErrors(parsed.error);
    return {
      ok: false,
      error: formatted.message,
      fieldErrors: formatted.fieldErrors,
    };
  }

  const { data, error } = await auth.supabase
    .from("site_settings")
    .upsert(
      {
        id: "main",
        profile: parsed.data.profile,
        hero: parsed.data.hero,
        about: parsed.data.about,
        work_intro: parsed.data.workIntro,
        skills_intro: parsed.data.skillsIntro,
        contact: parsed.data.contact,
      },
      { onConflict: "id" },
    )
    .select("updated_at")
    .single();

  if (error) {
    return { ok: false, error: error.message };
  }

  updateTag(CMS_CACHE_TAGS.all);
  updateTag(CMS_CACHE_TAGS.profile);

  return {
    ok: true,
    data: { updatedAt: data?.updated_at ?? new Date().toISOString() },
  };
}

// ============================================================================
// Projects CRUD, Publish Toggle, Featured Switch & Reorder
// ============================================================================

export async function saveProjectAction(
  payload: unknown,
): Promise<ActionResult<{ id: string }>> {
  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    return { ok: false, error: auth.message };
  }

  const parsed = projectInputSchema.safeParse(payload);
  if (!parsed.success) {
    const formatted = formatZodErrors(parsed.error);
    return {
      ok: false,
      error: formatted.message,
      fieldErrors: formatted.fieldErrors,
    };
  }

  const input = parsed.data;

  // Ensure single-featured uniqueness before setting featured = true
  if (input.featured) {
    const clearQuery = auth.supabase
      .from("projects")
      .update({ featured: false, theme: "ledger" })
      .eq("featured", true);

    const { error: clearError } = input.id
      ? await clearQuery.neq("id", input.id)
      : await clearQuery;

    if (clearError) {
      return { ok: false, error: clearError.message };
    }
  }

  const rowData = {
    slug: input.slug,
    number: input.number,
    title: input.title,
    category: input.category,
    year: input.year,
    description: input.description,
    tags: input.tags,
    href: input.href,
    image_url: input.image_url,
    media_url: input.media_url,
    featured: input.featured,
    theme: input.featured ? ("film" as const) : ("ledger" as const),
    featured_meta: input.featured_meta ?? null,
    supporting_meta: input.supporting_meta ?? null,
    sort_order: input.sort_order,
    is_published: input.is_published,
  };

  const query = input.id
    ? auth.supabase
        .from("projects")
        .update(rowData)
        .eq("id", input.id)
        .select("id")
        .single()
    : auth.supabase.from("projects").insert(rowData).select("id").single();

  const { data, error } = await query;

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "Failed to save project.",
    };
  }

  updateTag(CMS_CACHE_TAGS.all);
  updateTag(CMS_CACHE_TAGS.projects);

  return { ok: true, data: { id: data.id } };
}

export async function toggleProjectPublishAction(
  id: string,
  nextPublished: boolean,
): Promise<ActionResult> {
  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    return { ok: false, error: auth.message };
  }

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, error: "Invalid project ID." };
  }

  const { error } = await auth.supabase
    .from("projects")
    .update({ is_published: Boolean(nextPublished) })
    .eq("id", id);

  if (error) {
    return { ok: false, error: error.message };
  }

  updateTag(CMS_CACHE_TAGS.all);
  updateTag(CMS_CACHE_TAGS.projects);

  return { ok: true };
}

export async function setFeaturedProjectAction(
  id: string,
): Promise<ActionResult> {
  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    return { ok: false, error: auth.message };
  }

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, error: "Invalid project ID." };
  }

  // Fetch target project so we can seed featured_meta if it was previously supporting-only
  const { data: target, error: fetchError } = await auth.supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !target) {
    return { ok: false, error: fetchError?.message ?? "Project not found." };
  }

  const { error: clearError } = await auth.supabase
    .from("projects")
    .update({ featured: false, theme: "ledger" })
    .eq("featured", true)
    .neq("id", id);

  if (clearError) {
    return { ok: false, error: clearError.message };
  }

  const defaultFeaturedMeta = target.featured_meta ?? {
    featuredLabel: "Featured Project",
    linkLabel: "Visit project",
    heading: target.title.split(" ")[0] || target.title,
    subheading: target.title.split(" ").slice(1).join(" ") || "",
    duration: target.category,
    specs: Array.isArray(target.tags) ? target.tags.slice(0, 3).join(" • ") : "Web",
    note: target.description,
    visual: {
      description: `Preview of ${target.title}.`,
      transition: "Concept to Live",
      title: target.title.toUpperCase(),
      titleAccent: target.year,
      steps: ["Design", "Build", "Deliver"],
      category: target.category,
      caption: target.title,
    },
  };

  const { error: updateError } = await auth.supabase
    .from("projects")
    .update({
      featured: true,
      theme: "film",
      featured_meta: defaultFeaturedMeta,
    })
    .eq("id", id);

  if (updateError) {
    return { ok: false, error: updateError.message };
  }

  updateTag(CMS_CACHE_TAGS.all);
  updateTag(CMS_CACHE_TAGS.projects);

  return { ok: true };
}

export async function reorderProjectAction(
  id: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    return { ok: false, error: auth.message };
  }

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, error: "Invalid project ID." };
  }

  const { data: list, error } = await auth.supabase
    .from("projects")
    .select("id, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !list) {
    return { ok: false, error: error?.message ?? "Failed to load project order." };
  }

  const currentIndex = list.findIndex((item) => item.id === id);
  if (currentIndex === -1) return { ok: false, error: "Project not found." };

  const swapIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
  if (swapIndex < 0 || swapIndex >= list.length) {
    return { ok: true };
  }

  const nextList = [...list];
  [nextList[currentIndex], nextList[swapIndex]] = [
    nextList[swapIndex],
    nextList[currentIndex],
  ];

  await Promise.all(
    nextList.map((item, idx) =>
      auth.supabase
        .from("projects")
        .update({ sort_order: idx + 1 })
        .eq("id", item.id),
    ),
  );

  updateTag(CMS_CACHE_TAGS.all);
  updateTag(CMS_CACHE_TAGS.projects);

  return { ok: true };
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    return { ok: false, error: auth.message };
  }

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, error: "Invalid project ID." };
  }

  const { error } = await auth.supabase.from("projects").delete().eq("id", id);

  if (error) {
    return { ok: false, error: error.message };
  }

  updateTag(CMS_CACHE_TAGS.all);
  updateTag(CMS_CACHE_TAGS.projects);

  return { ok: true };
}

// ============================================================================
// Skills CRUD, Publish Toggle & Reorder
// ============================================================================

export async function saveSkillAction(
  payload: unknown,
): Promise<ActionResult<{ id: string }>> {
  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    return { ok: false, error: auth.message };
  }

  const parsed = skillInputSchema.safeParse(payload);
  if (!parsed.success) {
    const formatted = formatZodErrors(parsed.error);
    return {
      ok: false,
      error: formatted.message,
      fieldErrors: formatted.fieldErrors,
    };
  }

  const input = parsed.data;
  const rowData = {
    slug: input.slug,
    number: input.number,
    group_name: input.group_name,
    items: input.items,
    summary: input.summary,
    sort_order: input.sort_order,
    is_published: input.is_published,
  };

  const query = input.id
    ? auth.supabase
        .from("skills")
        .update(rowData)
        .eq("id", input.id)
        .select("id")
        .single()
    : auth.supabase.from("skills").insert(rowData).select("id").single();

  const { data, error } = await query;

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Failed to save skill." };
  }

  updateTag(CMS_CACHE_TAGS.all);
  updateTag(CMS_CACHE_TAGS.skills);

  return { ok: true, data: { id: data.id } };
}

export async function toggleSkillPublishAction(
  id: string,
  nextPublished: boolean,
): Promise<ActionResult> {
  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    return { ok: false, error: auth.message };
  }

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, error: "Invalid skill ID." };
  }

  const { error } = await auth.supabase
    .from("skills")
    .update({ is_published: Boolean(nextPublished) })
    .eq("id", id);

  if (error) {
    return { ok: false, error: error.message };
  }

  updateTag(CMS_CACHE_TAGS.all);
  updateTag(CMS_CACHE_TAGS.skills);

  return { ok: true };
}

export async function reorderSkillAction(
  id: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    return { ok: false, error: auth.message };
  }

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, error: "Invalid skill ID." };
  }

  const { data: list, error } = await auth.supabase
    .from("skills")
    .select("id, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !list) {
    return { ok: false, error: error?.message ?? "Failed to load skill order." };
  }

  const currentIndex = list.findIndex((item) => item.id === id);
  if (currentIndex === -1) return { ok: false, error: "Skill not found." };

  const swapIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
  if (swapIndex < 0 || swapIndex >= list.length) {
    return { ok: true };
  }

  const nextList = [...list];
  [nextList[currentIndex], nextList[swapIndex]] = [
    nextList[swapIndex],
    nextList[currentIndex],
  ];

  await Promise.all(
    nextList.map((item, idx) =>
      auth.supabase
        .from("skills")
        .update({ sort_order: idx + 1 })
        .eq("id", item.id),
    ),
  );

  updateTag(CMS_CACHE_TAGS.all);
  updateTag(CMS_CACHE_TAGS.skills);

  return { ok: true };
}

export async function deleteSkillAction(id: string): Promise<ActionResult> {
  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    return { ok: false, error: auth.message };
  }

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, error: "Invalid skill ID." };
  }

  const { error } = await auth.supabase.from("skills").delete().eq("id", id);

  if (error) {
    return { ok: false, error: error.message };
  }

  updateTag(CMS_CACHE_TAGS.all);
  updateTag(CMS_CACHE_TAGS.skills);

  return { ok: true };
}

// ============================================================================
// Project Duplication & Full JSON Backup Actions
// ============================================================================

export async function duplicateProjectAction(
  id: string,
): Promise<ActionResult<{ id: string; title: string }>> {
  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    return { ok: false, error: auth.message };
  }

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, error: "Invalid project ID." };
  }

  const [{ data: source, error: sourceError }, { data: existing, error: listError }] =
    await Promise.all([
      auth.supabase.from("projects").select("*").eq("id", id).maybeSingle(),
      auth.supabase.from("projects").select("slug, sort_order"),
    ]);

  if (sourceError) {
    return { ok: false, error: sourceError.message };
  }
  if (!source) {
    return { ok: false, error: "Project not found." };
  }
  if (listError) {
    return { ok: false, error: listError.message };
  }

  const duplicatedPayload = buildDuplicatedProjectPayload(
    source as CmsProjectRecord,
    existing ?? [],
  );

  const { data: inserted, error: insertError } = await auth.supabase
    .from("projects")
    .insert(duplicatedPayload)
    .select("id, title")
    .single();

  if (insertError || !inserted) {
    return {
      ok: false,
      error: insertError?.message ?? "Failed to duplicate project.",
    };
  }

  updateTag(CMS_CACHE_TAGS.all);
  updateTag(CMS_CACHE_TAGS.projects);

  return {
    ok: true,
    data: { id: inserted.id, title: inserted.title },
  };
}

export async function exportCmsBackupAction(): Promise<
  ActionResult<{
    filename: string;
    json: string;
    counts: { projects: number; skills: number };
  }>
> {
  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    return { ok: false, error: auth.message };
  }

  const [settingsResult, projectsResult, skillsResult] = await Promise.all([
    getCmsSiteSettings(),
    getCmsProjects(),
    getCmsSkills(),
  ]);

  const fetchError =
    settingsResult.error ?? projectsResult.error ?? skillsResult.error;
  if (fetchError) {
    return {
      ok: false,
      error: `Failed to read CMS data for backup: ${fetchError}`,
    };
  }

  const exportedAt = new Date().toISOString();
  const payload = buildCmsBackupPayload({
    siteUrl,
    exportedAt,
    settings: settingsResult.settings,
    projects: projectsResult.projects,
    skills: skillsResult.skills,
  });

  return {
    ok: true,
    data: {
      filename: getBackupFilename(exportedAt),
      json: serializeCmsBackup(payload),
      counts: payload.counts,
    },
  };
}

