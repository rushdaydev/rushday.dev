import type { Metadata } from "next";
import type {
  CmsProjectRecord,
  CmsSkillRecord,
  SiteSettings,
  SupportingProjectMeta,
} from "../content.type";

const FALLBACK_NAME = "Rusydi Ahmad Azwari";
const FALLBACK_ROLE = "Web & Creative Developer";
const FALLBACK_DESCRIPTION =
  "Portfolio of web applications, interfaces, and code-driven video projects.";
const FALLBACK_HEADLINE_TOP = "Design meets";
const FALLBACK_HEADLINE_ACCENT = "delivery.";
const FALLBACK_FACTS_LINE = "WEB APPLICATIONS / CREATIVE TOOLING / INTERFACES";

export interface OpenGraphModel {
  name: string;
  roleLabel: string;
  headlineTop: string;
  headlineAccent: string;
  hostLabel: string;
  factsLine: string;
}

export interface CmsBackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  site: string;
  counts: {
    projects: number;
    skills: number;
  };
  data: {
    settings: SiteSettings;
    projects: CmsProjectRecord[];
    skills: CmsSkillRecord[];
  };
}

export interface DuplicatedProjectPayload {
  slug: string;
  number: string;
  title: string;
  category: string;
  year: string;
  description: string;
  tags: string[];
  href: string;
  image_url: string | null;
  media_url: string | null;
  featured: false;
  theme: "ledger";
  featured_meta: null;
  supporting_meta: SupportingProjectMeta;
  sort_order: number;
  is_published: false;
}

export function buildSiteMetadata(
  settings: SiteSettings,
  siteUrl: string,
): Metadata {
  const name = settings.profile.name?.trim() || FALLBACK_NAME;
  const defaultTitle = `${name} — ${FALLBACK_ROLE}`;
  const description =
    settings.hero.subtitle?.trim() ||
    settings.profile.intro?.trim() ||
    FALLBACK_DESCRIPTION;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: defaultTitle,
      template: `%s | ${name}`,
    },
    description,
    applicationName: name,
    creator: name,
    publisher: name,
    alternates: { canonical: "/" },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: defaultTitle,
      description,
      url: "/",
      siteName: name,
      locale: "en_ID",
      type: "website",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: defaultTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export function buildOpenGraphModel(
  settings: SiteSettings,
  siteUrl: string,
): OpenGraphModel {
  const name = (settings.profile.name?.trim() || FALLBACK_NAME).toUpperCase();
  const topParts = [
    settings.about.headingLine1?.trim(),
    settings.about.headingLine2?.trim(),
  ].filter(Boolean);
  const headlineTop =
    topParts.length > 0 ? topParts.join(" ") : FALLBACK_HEADLINE_TOP;
  const headlineAccent =
    settings.about.headingAccent?.trim() || FALLBACK_HEADLINE_ACCENT;

  let hostLabel = "RUSHDAY.DEV";
  try {
    hostLabel = new URL(siteUrl).host.toUpperCase();
  } catch {
    hostLabel = "RUSHDAY.DEV";
  }

  const facts = (settings.workIntro.facts ?? [])
    .map((fact) => fact.trim())
    .filter(Boolean);
  const factsLine =
    facts.length > 0
      ? facts.slice(0, 3).join(" / ").toUpperCase()
      : FALLBACK_FACTS_LINE;

  return {
    name,
    roleLabel: FALLBACK_ROLE.toUpperCase(),
    headlineTop,
    headlineAccent,
    hostLabel,
    factsLine,
  };
}

export function buildCmsBackupPayload(input: {
  siteUrl: string;
  exportedAt: string;
  settings: SiteSettings;
  projects: CmsProjectRecord[];
  skills: CmsSkillRecord[];
}): CmsBackupPayload {
  return {
    schemaVersion: 1,
    exportedAt: input.exportedAt,
    site: input.siteUrl,
    counts: {
      projects: input.projects.length,
      skills: input.skills.length,
    },
    data: {
      settings: input.settings,
      projects: input.projects,
      skills: input.skills,
    },
  };
}

export function serializeCmsBackup(payload: CmsBackupPayload): string {
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function getBackupFilename(exportedAtIso: string): string {
  const datePart = exportedAtIso.slice(0, 10);
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : "snapshot";
  return `rushday-cms-backup-${safeDate}.json`;
}

function buildUniqueCopySlug(
  sourceSlug: string,
  existingSlugs: Set<string>,
): string {
  const base = sourceSlug
    .trim()
    .toLowerCase()
    .replace(/-copy(?:-\d+)?$/, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "project";

  const firstCandidate = `${base}-copy`;
  if (!existingSlugs.has(firstCandidate)) {
    return firstCandidate;
  }

  let counter = 2;
  while (existingSlugs.has(`${base}-copy-${counter}`)) {
    counter += 1;
  }
  return `${base}-copy-${counter}`;
}

export function buildDuplicatedProjectPayload(
  source: CmsProjectRecord,
  existingProjects: Pick<CmsProjectRecord, "slug" | "sort_order">[],
): DuplicatedProjectPayload {
  const existingSlugs = new Set(existingProjects.map((item) => item.slug));
  const maxOrder = existingProjects.reduce(
    (max, item) => Math.max(max, item.sort_order ?? 0),
    0,
  );
  const nextOrder = maxOrder + 1;

  const supportingMeta: SupportingProjectMeta = source.supporting_meta
    ? {
        brief: source.supporting_meta.brief,
        labels: { ...source.supporting_meta.labels },
      }
    : {
        brief: source.description,
        labels: {
          index: source.category,
          action: source.featured_meta?.featuredLabel || "Selected project",
          artworkTop: source.featured_meta?.heading || source.title,
          artworkBottom: source.featured_meta?.subheading || source.year,
          artworkDescription:
            source.featured_meta?.visual?.description ||
            `Preview of ${source.title}.`,
          link: source.featured_meta?.linkLabel || "Visit website",
        },
      };

  return {
    slug: buildUniqueCopySlug(source.slug, existingSlugs),
    number: String(nextOrder).padStart(2, "0"),
    title: `${source.title} (Copy)`,
    category: source.category,
    year: source.year,
    description: source.description,
    tags: [...(source.tags ?? [])],
    href: source.href,
    image_url: source.image_url,
    media_url: source.media_url,
    featured: false,
    theme: "ledger",
    featured_meta: null,
    supporting_meta: supportingMeta,
    sort_order: nextOrder,
    is_published: false,
  };
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const entryValue = (value as Record<string, unknown>)[key];
      if (entryValue !== undefined) {
        sorted[key] = canonicalize(entryValue);
      }
    }
    return sorted;
  }
  return value;
}

export function hasUnsavedChanges(
  initialValue: unknown,
  currentValue: unknown,
): boolean {
  return (
    JSON.stringify(canonicalize(initialValue)) !==
    JSON.stringify(canonicalize(currentValue))
  );
}

export const ILLUSTRATION_DISCLAIMER_LABEL = "Illustration only";

export function hasIllustrationDisclaimer(
  disclaimer?: string | null,
): boolean {
  return Boolean(disclaimer && disclaimer.trim().length > 0);
}

export function resolveIllustrationDisclaimer(enabled: boolean): string {
  return enabled ? ILLUSTRATION_DISCLAIMER_LABEL : "";
}

