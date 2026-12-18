export type ProjectTheme = "film" | "ledger";
export type FeaturedProjectTheme = Extract<ProjectTheme, "film">;
export type SupportingProjectTheme = Exclude<
  ProjectTheme,
  FeaturedProjectTheme
>;

export interface FeaturedProjectVisual {
  description: string;
  transition: string;
  title: string;
  titleAccent: string;
  steps: [string, string, string];
  category: string;
  caption: string;
}

export interface FeaturedProjectMeta {
  featuredLabel: string;
  linkLabel: string;
  heading: string;
  subheading: string;
  duration: string;
  specs: string;
  note: string;
  visual: FeaturedProjectVisual;
}

export interface SupportingProjectLabels {
  index: string;
  action: string;
  artworkTop: string;
  artworkBottom: string;
  artworkDescription: string;
  artworkDisclaimer?: string;
  link: string;
}

export interface SupportingProjectMeta {
  brief: string;
  labels: SupportingProjectLabels;
}

interface ProjectBase {
  number: string;
  title: string;
  category: string;
  year: string;
  description: string;
  tags: string[];
  href: string;
  image: string | null;
  media: string | null;
}

export interface FeaturedProject extends ProjectBase, FeaturedProjectMeta {
  featured: true;
  theme: FeaturedProjectTheme;
}

export interface SupportingProject extends ProjectBase, SupportingProjectMeta {
  featured: false;
  theme: SupportingProjectTheme;
}

export type Project = FeaturedProject | SupportingProject;

export interface SkillItem {
  id: string;
  number: string;
  group: string;
  items: string;
  summary: string;
}

export interface SiteProfileSettings {
  name: string;
  location: string;
  timezone: string;
  email: string;
  github: string;
  fiverr: string;
  intro: string;
  availability: string;
}

export interface SiteHeroSettings {
  rotatingWords: string[];
  subtitle: string;
}

export interface SiteAboutSettings {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  headingAccent: string;
  avatarUrl: string;
  portraitLabel: string;
  lead: string;
  paragraphs: string[];
}

export interface SiteWorkIntroSettings {
  topbarLabel: string;
  topbarMeta: string;
  eyebrow: string;
  description: string;
  facts: string[];
}

export interface SiteSkillsIntroSettings {
  eyebrow: string;
  description: string;
}

export interface SiteContactSettings {
  eyebrow: string;
  description: string;
  footerNote: string;
}

export interface SiteSettings {
  profile: SiteProfileSettings;
  hero: SiteHeroSettings;
  about: SiteAboutSettings;
  workIntro: SiteWorkIntroSettings;
  skillsIntro: SiteSkillsIntroSettings;
  contact: SiteContactSettings;
  updatedAt?: string;
}

export interface PublicSiteContent {
  settings: SiteSettings;
  projects: Project[];
  skills: SkillItem[];
  source: "supabase" | "fallback";
}

export interface CmsProjectRecord {
  id: string;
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
  featured: boolean;
  theme: ProjectTheme;
  featured_meta: FeaturedProjectMeta | null;
  supporting_meta: SupportingProjectMeta | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface CmsSkillRecord {
  id: string;
  slug: string;
  number: string;
  group_name: string;
  items: string;
  summary: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}
