-- ============================================================================
-- Rushday.dev Personal CMS — Supabase PostgreSQL Schema, RLS Policies & Seed
-- Run once in Supabase SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Owner Registry (Single-Owner Authorization for RLS)
-- After creating your owner account in Supabase Auth (with Sign-ups disabled),
-- insert your auth.users UUID here:
--   insert into public.cms_owners (user_id) values ('YOUR-AUTH-USER-UUID');
-- ----------------------------------------------------------------------------
create table if not exists public.cms_owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.cms_owners enable row level security;

-- Lock down direct API reads/writes on cms_owners; only security-definer helper checks it
revoke all on public.cms_owners from anon, authenticated;

create or replace function public.is_cms_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.cms_owners
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_cms_owner() from public;
grant execute on function public.is_cms_owner() to authenticated, anon;

-- ----------------------------------------------------------------------------
-- 2. Shared updated_at trigger
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. Site Settings (Profile + Hero + About + Work Intro + Skills Intro + Contact)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id text primary key default 'main' check (id = 'main'),
  profile jsonb not null,
  hero jsonb not null,
  about jsonb not null,
  work_intro jsonb not null,
  skills_intro jsonb not null,
  contact jsonb not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site_settings" on public.site_settings;
create policy "Public can read site_settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Owner can manage site_settings" on public.site_settings;
create policy "Owner can manage site_settings"
  on public.site_settings
  for all
  to authenticated
  using (public.is_cms_owner())
  with check (public.is_cms_owner());

-- ----------------------------------------------------------------------------
-- 4. Projects (Featured & Supporting)
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  number text not null,
  title text not null,
  category text not null,
  year text not null,
  description text not null,
  tags text[] not null default '{}',
  href text not null,
  image_url text,
  media_url text,
  featured boolean not null default false,
  theme text not null default 'ledger' check (theme in ('film', 'ledger')),
  featured_meta jsonb,
  supporting_meta jsonb,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enforce at most one featured project at a time
drop index if exists idx_projects_single_featured;
create unique index idx_projects_single_featured
  on public.projects (featured)
  where featured = true;

create index if not exists idx_projects_order
  on public.projects (is_published, sort_order, created_at);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Owner can manage all projects" on public.projects;
create policy "Owner can manage all projects"
  on public.projects
  for all
  to authenticated
  using (public.is_cms_owner())
  with check (public.is_cms_owner());

-- ----------------------------------------------------------------------------
-- 5. Skills & Capabilities
-- ----------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  number text not null,
  group_name text not null,
  items text not null,
  summary text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_skills_order
  on public.skills (is_published, sort_order, created_at);

drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at
before update on public.skills
for each row execute function public.set_updated_at();

alter table public.skills enable row level security;

drop policy if exists "Public can read published skills" on public.skills;
create policy "Public can read published skills"
  on public.skills
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Owner can manage all skills" on public.skills;
create policy "Owner can manage all skills"
  on public.skills
  for all
  to authenticated
  using (public.is_cms_owner())
  with check (public.is_cms_owner());

-- ----------------------------------------------------------------------------
-- 6. Initial Seed Data (Idempotent — matches current rushday.dev content)
-- ----------------------------------------------------------------------------
insert into public.site_settings (id, profile, hero, about, work_intro, skills_intro, contact)
values (
  'main',
  '{
    "name": "Rusydi Ahmad Azwari",
    "location": "Bogor, Indonesia",
    "timezone": "UTC+7",
    "email": "hi@rushday.dev",
    "github": "https://github.com/rushdaydev",
    "fiverr": "https://www.fiverr.com/s/lr3zPY2",
    "intro": "I make digital things move, work, and feel like they belong.",
    "availability": "Available for selected projects"
  }'::jsonb,
  '{
    "rotatingWords": ["EXPERIENCE", "WEBSITE", "APPLICATION", "VIDEOS"],
    "subtitle": "I build company profiles, web applications, and code-driven visuals through clean engineering, thoughtful interface work, and purposeful motion."
  }'::jsonb,
  '{
    "eyebrow": "01 / A little about me",
    "headingLine1": "Design",
    "headingLine2": "meets",
    "headingAccent": "delivery.",
    "avatarUrl": "media/avatar.a61dd48cdb14.jpg",
    "portraitLabel": "RUSYDI AHMAD AZWARI / BOGOR, ID",
    "lead": "I’m Rusydi, a developer who cares about how digital things work and how they make people feel.",
    "paragraphs": [
      "My work spans web development, interface design, and code-driven visuals. I can take a project from an early idea or visual reference through to a working digital experience.",
      "I focus on clear layouts, useful interactions, and the systems that make each experience work. Before moving into development, I worked in telecom infrastructure, where I learned to solve problems under SLA deadlines during long afternoon-to-night shifts. That experience still shapes how I approach development: investigate the issue, understand the constraints, and build a reliable solution."
    ]
  }'::jsonb,
  '{
    "topbarLabel": "02 / Selected work",
    "topbarMeta": "Web applications · Interfaces · Creative tools",
    "eyebrow": "Selected work / 2024—2026",
    "description": "A selection of web applications, interfaces, and creative tools. The projects range from an illustration portfolio and internal business software to a workflow for turning articles and scripts into explainer videos.",
    "facts": ["Web applications", "Creative tooling", "Interface systems"]
  }'::jsonb,
  '{
    "eyebrow": "04 / Capabilities",
    "description": "I choose tools to suit the work, from building web applications to adding motion and developing visual ideas."
  }'::jsonb,
  '{
    "eyebrow": "05 / Available for Web Projects",
    "description": "Need a company profile, landing page, or web application for your business? Send your brief by email—clear scope, clean code, and reliable delivery.",
    "footerNote": "Designed with intention / Built with care ❤️"
  }'::jsonb
)
on conflict (id) do nothing;

insert into public.projects (
  slug, number, title, category, year, description, tags, href, image_url, media_url,
  featured, theme, featured_meta, supporting_meta, sort_order, is_published
)
values
(
  'kestrel-build',
  '01',
  'Kestrel Build',
  'B2B COMPANY PROFILE',
  '2026',
  'A conversion-focused company profile for Kestrel Build, a commercial architecture and design-build firm. Built with React, TypeScript, and Tailwind CSS to showcase turnkey capabilities, project case studies, and lead generation.',
  array['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
  'https://kestrel.rushday.dev/',
  'https://assets.rushday.dev/projects/kerstrel.avif',
  null,
  true,
  'film',
  '{
    "featuredLabel": "Featured Project",
    "linkLabel": "Visit live demo",
    "heading": "Kestrel",
    "subheading": "Build.",
    "duration": "B2B Flagship",
    "specs": "React • TypeScript • Tailwind",
    "note": "Designed with a modern Swiss editorial system—combining fixed-cost transparency messaging, filterable case studies, and a discovery call booking flow.",
    "visual": {
      "description": "Preview of the Kestrel Build commercial architecture and design-build company profile.",
      "transition": "Concept to Live Demo",
      "title": "COMMERCIAL",
      "titleAccent": "DESIGN-BUILD",
      "steps": ["Swiss Editorial UI", "Filterable Case Studies", "Discovery Call Flow"],
      "category": "B2B ARCHITECTURE • NY / ATX",
      "caption": "98.4% On-Schedule Delivery • $180M+ Value Delivered"
    }
  }'::jsonb,
  null,
  1,
  true
),
(
  'rushday-dev',
  '02',
  'Rushday.dev',
  'PERSONAL WEBSITE',
  '2026',
  'My personal website, built with Next.js App Router, TypeScript, Tailwind CSS, and GSAP.',
  array['Next.js', 'TypeScript', 'GSAP'],
  'https://github.com/rushdaydev',
  'https://assets.rushday.dev/projects/rushday.dev.avif',
  null,
  false,
  'ledger',
  null,
  '{
    "brief": "My personal website, built end to end with Next.js App Router, TypeScript, Tailwind CSS, and GSAP. The project preview shows the hero section of the site.",
    "labels": {
      "index": "Portfolio system",
      "action": "Personal website",
      "artworkTop": "Personal site",
      "artworkBottom": "Hero",
      "artworkDescription": "Screenshot of the hero section of the RUSYDI.DEV personal website.",
      "link": "GitHub profile"
    }
  }'::jsonb,
  2,
  true
),
(
  'orago',
  '03',
  'Orago',
  'E-COMMERCE STOREFRONT',
  '2024',
  'A full-stack organic grocery e-commerce storefront built for the Indonesian market. Engineered with Next.js, TypeScript, and Tailwind CSS with dynamic catalog filtering, cart management, and end-to-end checkout.',
  array['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase Postgres', 'REST API'],
  'https://orago.rushday.dev/',
  'https://assets.rushday.dev/projects/orago.avif',
  null,
  false,
  'ledger',
  null,
  '{
    "brief": "A fully operational organic grocery storefront built end to end with Next.js, TypeScript, and Tailwind CSS. Combines a warm editorial visual direction with practical e-commerce flows including category and price-range filters, wishlist, and cart management.",
    "labels": {
      "index": "E-commerce storefront",
      "action": "Full-stack online store",
      "artworkTop": "Orago",
      "artworkBottom": "Grocer",
      "artworkDescription": "Preview of the Orago organic grocery e-commerce storefront.",
      "link": "Visit website"
    }
  }'::jsonb,
  3,
  true
),
(
  'tengen-hekaru',
  '04',
  'Tengen Hekaru',
  'ILLUSTRATION PORTFOLIO',
  '2025',
  'A personal website for illustrator Tengen Hekaru to showcase illustration work. I built the site with Next.js, TypeScript, and Sanity CMS.',
  array['Next.js', 'TypeScript', 'Sanity CMS'],
  'https://hekaru.vercel.app/',
  'https://assets.rushday.dev/projects/tegen-hekaru.avif',
  null,
  false,
  'ledger',
  null,
  '{
    "brief": "A personal illustration portfolio built end to end with Next.js, TypeScript, and Sanity CMS. It gives Tengen Hekaru a website to showcase illustration work. The preview is an abstract visual representation, not a screenshot of the website.",
    "labels": {
      "index": "Personal website",
      "action": "Illustration portfolio",
      "artworkTop": "Illustration",
      "artworkBottom": "Portfolio",
      "artworkDescription": "Abstract artwork for the Tengen Hekaru illustration portfolio, not a screenshot of the website.",
      "link": "Visit website"
    }
  }'::jsonb,
  4,
  true
),
(
  'internal-business-app',
  '05',
  'Internal Business App',
  'WEB APPLICATION',
  '2024',
  'Frontend engineering for an internal business application that processes company data and calculates taxes. I integrated REST APIs and collaborated daily with the backend team. The application includes role-based access control (RBAC).',
  array['Next.js', 'TypeScript', 'REST API'],
  'https://github.com/rushdaydev',
  'https://assets.rushday.dev/projects/internal-business-app.avif',
  null,
  false,
  'ledger',
  null,
  '{
    "brief": "I worked on the frontend of an internal business application for processing company data and calculating taxes, integrating REST APIs and collaborating daily with the backend team. The application includes role-based access control (RBAC). Note: The thumbnail is an original conceptual illustration only, not a screenshot of the actual application.",
    "labels": {
      "index": "Internal web application",
      "action": "Internal tool",
      "artworkTop": "Business app",
      "artworkBottom": "Web app",
      "artworkDescription": "Conceptual illustration representing an internal business and tax ledger application — illustration only, not an actual screenshot.",
      "artworkDisclaimer": "Illustration only",
      "link": "GitHub profile"
    }
  }'::jsonb,
  5,
  true
)
on conflict (slug) do nothing;

insert into public.skills (slug, number, group_name, items, summary, sort_order, is_published)
values
(
  'develop',
  '01',
  'Develop',
  'React · Next.js App Router · TypeScript · Tailwind CSS',
  'Building responsive web interfaces and interactive experiences with modern frontend technologies.',
  1,
  true
),
(
  'engineer',
  '02',
  'Engineer',
  'Node.js · Express.js · Supabase Postgres · REST APIs · RLS',
  'Developing application logic, APIs, and data layers to support reliable digital products.',
  2,
  true
),
(
  'animate',
  '03',
  'Animate',
  'GSAP · ScrollTrigger · Lenis · Remotion',
  'Bringing interfaces and visuals to life through purposeful motion, animation, and code-driven video.',
  3,
  true
),
(
  'explore',
  '04',
  'Explore',
  'Voicebox TTS · FFmpeg · 16:9 / 9:16 pipelines',
  'Experimenting with creative automation, generated narration, and repeatable media production workflows.',
  4,
  true
),
(
  'design',
  '05',
  'Design',
  'Responsive UI systems · shadcn/ui · Visual storyboarding',
  'Shaping clear and consistent interfaces through layout, visual hierarchy, and practical design decisions.',
  5,
  true
)
on conflict (slug) do nothing;
