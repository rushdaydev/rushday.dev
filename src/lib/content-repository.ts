import { cacheLife, cacheTag } from "next/cache";
import {
  defaultSiteSettings,
  projects as defaultProjects,
  skills as defaultSkills,
} from "@/lib/content";
import type {
  CmsProjectRecord,
  CmsSkillRecord,
  FeaturedProject,
  FeaturedProjectMeta,
  Project,
  PublicSiteContent,
  SiteSettings,
  SkillItem,
  SupportingProject,
  SupportingProjectMeta,
} from "@/lib/content.type";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const CMS_CACHE_TAGS = {
  all: "site-content",
  profile: "site-profile",
  projects: "projects",
  skills: "skills",
} as const;

const FALLBACK_FEATURED_META: FeaturedProjectMeta = {
  featuredLabel: "Featured Project",
  linkLabel: "Visit project",
  heading: "Featured",
  subheading: "Project.",
  duration: "Flagship",
  specs: "Web Application",
  note: "Selected flagship work.",
  visual: {
    description: "Project preview.",
    transition: "Concept to Production",
    title: "FEATURED",
    titleAccent: "WORK",
    steps: ["Design", "Engineering", "Delivery"],
    category: "WEB APPLICATION",
    caption: "Selected work",
  },
};

function makeFallbackSupportingMeta(record: CmsProjectRecord): SupportingProjectMeta {
  return {
    brief: record.description,
    labels: {
      index: record.category,
      action: "Selected work",
      artworkTop: record.title,
      artworkBottom: record.year,
      artworkDescription: `Preview of ${record.title}.`,
      link: "Visit project",
    },
  };
}

function mapRowToPublicProject(row: CmsProjectRecord): Project {
  const base = {
    number: row.number,
    title: row.title,
    category: row.category,
    year: row.year,
    description: row.description,
    tags: Array.isArray(row.tags) ? row.tags : [],
    href: row.href,
    image: row.image_url,
    media: row.media_url,
  };

  if (row.featured) {
    const meta = row.featured_meta ?? FALLBACK_FEATURED_META;
    const featuredProject: FeaturedProject = {
      ...base,
      featured: true,
      theme: "film",
      featuredLabel: meta.featuredLabel || FALLBACK_FEATURED_META.featuredLabel,
      linkLabel: meta.linkLabel || FALLBACK_FEATURED_META.linkLabel,
      heading: meta.heading || row.title,
      subheading: meta.subheading ?? "",
      duration: meta.duration || FALLBACK_FEATURED_META.duration,
      specs: meta.specs || FALLBACK_FEATURED_META.specs,
      note: meta.note || "",
      visual: meta.visual ?? FALLBACK_FEATURED_META.visual,
    };
    return featuredProject;
  }

  const meta = row.supporting_meta ?? makeFallbackSupportingMeta(row);
  const supportingProject: SupportingProject = {
    ...base,
    featured: false,
    theme: "ledger",
    brief: meta.brief || row.description,
    labels: meta.labels ?? makeFallbackSupportingMeta(row).labels,
  };
  return supportingProject;
}

function mergeSiteSettings(
  row: {
    profile?: Partial<SiteSettings["profile"]> | null;
    hero?: Partial<SiteSettings["hero"]> | null;
    about?: Partial<SiteSettings["about"]> | null;
    work_intro?: Partial<SiteSettings["workIntro"]> | null;
    skills_intro?: Partial<SiteSettings["skillsIntro"]> | null;
    contact?: Partial<SiteSettings["contact"]> | null;
    updated_at?: string;
  } | null,
): SiteSettings {
  if (!row) return defaultSiteSettings;

  return {
    profile: {
      ...defaultSiteSettings.profile,
      ...(row.profile ?? {}),
    },
    hero: {
      ...defaultSiteSettings.hero,
      ...(row.hero ?? {}),
      rotatingWords:
        Array.isArray(row.hero?.rotatingWords) &&
        row.hero.rotatingWords.length > 0
          ? row.hero.rotatingWords
          : defaultSiteSettings.hero.rotatingWords,
    },
    about: {
      ...defaultSiteSettings.about,
      ...(row.about ?? {}),
      paragraphs:
        Array.isArray(row.about?.paragraphs) && row.about.paragraphs.length > 0
          ? row.about.paragraphs
          : defaultSiteSettings.about.paragraphs,
    },
    workIntro: {
      ...defaultSiteSettings.workIntro,
      ...(row.work_intro ?? {}),
      facts:
        Array.isArray(row.work_intro?.facts) && row.work_intro.facts.length > 0
          ? row.work_intro.facts
          : defaultSiteSettings.workIntro.facts,
    },
    skillsIntro: {
      ...defaultSiteSettings.skillsIntro,
      ...(row.skills_intro ?? {}),
    },
    contact: {
      ...defaultSiteSettings.contact,
      ...(row.contact ?? {}),
    },
    updatedAt: row.updated_at,
  };
}

export async function getPublicSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(CMS_CACHE_TAGS.all, CMS_CACHE_TAGS.profile);

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return defaultSiteSettings;
  }

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select(
        "profile, hero, about, work_intro, skills_intro, contact, updated_at",
      )
      .eq("id", "main")
      .maybeSingle();

    if (error || !data) {
      return defaultSiteSettings;
    }

    return mergeSiteSettings(data);
  } catch {
    return defaultSiteSettings;
  }
}

export async function getPublicProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CMS_CACHE_TAGS.all, CMS_CACHE_TAGS.projects);

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return defaultProjects;
  }

  try {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("is_published", true)
      .order("featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) {
      return defaultProjects;
    }

    return (data as CmsProjectRecord[]).map(mapRowToPublicProject);
  } catch {
    return defaultProjects;
  }
}

export async function getPublicSkills(): Promise<SkillItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CMS_CACHE_TAGS.all, CMS_CACHE_TAGS.skills);

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return defaultSkills;
  }

  try {
    const { data, error } = await supabase
      .from("skills")
      .select("slug, number, group_name, items, summary")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) {
      return defaultSkills;
    }

    return data.map((row) => ({
      id: row.slug,
      number: row.number,
      group: row.group_name,
      items: row.items,
      summary: row.summary,
    }));
  } catch {
    return defaultSkills;
  }
}

export async function getPublicSiteContent(): Promise<PublicSiteContent> {
  "use cache";
  cacheLife("hours");
  cacheTag(
    CMS_CACHE_TAGS.all,
    CMS_CACHE_TAGS.profile,
    CMS_CACHE_TAGS.projects,
    CMS_CACHE_TAGS.skills,
  );

  const supabase = createPublicSupabaseClient();
  const [settings, projects, skills] = await Promise.all([
    getPublicSiteSettings(),
    getPublicProjects(),
    getPublicSkills(),
  ]);

  return {
    settings,
    projects,
    skills,
    source: supabase ? "supabase" : "fallback",
  };
}

// ============================================================================
// Dynamic Authenticated CMS Readers (includes drafts, never cached)
// ============================================================================

export async function getCmsSiteSettings(): Promise<{
  settings: SiteSettings;
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      settings: defaultSiteSettings,
      error: "Supabase is not configured.",
    };
  }

  const { data, error } = await supabase
    .from("site_settings")
    .select(
      "profile, hero, about, work_intro, skills_intro, contact, updated_at",
    )
    .eq("id", "main")
    .maybeSingle();

  if (error) {
    return { settings: defaultSiteSettings, error: error.message };
  }

  return { settings: mergeSiteSettings(data), error: null };
}

export async function getCmsProjects(): Promise<{
  projects: CmsProjectRecord[];
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { projects: [], error: "Supabase is not configured." };
  }

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return { projects: [], error: error.message };
  }

  return { projects: (data ?? []) as CmsProjectRecord[], error: null };
}

export async function getCmsSkills(): Promise<{
  skills: CmsSkillRecord[];
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { skills: [], error: "Supabase is not configured." };
  }

  const { data, error } = await supabase
    .from("skills")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return { skills: [], error: error.message };
  }

  return { skills: (data ?? []) as CmsSkillRecord[], error: null };
}
