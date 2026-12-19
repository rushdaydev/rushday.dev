import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCmsBackupPayload,
  buildDuplicatedProjectPayload,
  buildOpenGraphModel,
  buildSiteMetadata,
  getBackupFilename,
  hasIllustrationDisclaimer,
  hasUnsavedChanges,
  ILLUSTRATION_DISCLAIMER_LABEL,
  resolveIllustrationDisclaimer,
  serializeCmsBackup,
} from "./quickWins.ts";

const sampleSettings = {
  profile: {
    name: "Rusydi Ahmad Azwari",
    location: "Bogor, Indonesia",
    timezone: "UTC+7",
    email: "hi@rushday.dev",
    github: "https://github.com/rushdaydev",
    fiverr: "https://www.fiverr.com/s/lr3zPY2",
    intro: "I make digital things move, work, and feel like they belong.",
    availability: "Available for selected projects",
  },
  hero: {
    rotatingWords: ["EXPERIENCE", "WEBSITE"],
    subtitle: "I build company profiles and web applications.",
  },
  about: {
    eyebrow: "01 / A little about me",
    headingLine1: "Design",
    headingLine2: "meets",
    headingAccent: "delivery.",
    avatarUrl: "media/avatar.jpg",
    portraitLabel: "RUSYDI / BOGOR, ID",
    lead: "Lead text.",
    paragraphs: ["Paragraph one."],
  },
  workIntro: {
    topbarLabel: "02 / Selected work",
    topbarMeta: "Web applications · Interfaces",
    eyebrow: "Selected work / 2024—2026",
    description: "Work intro description.",
    facts: ["Company Profiles", "E-Commerce", "Web Apps"],
  },
  skillsIntro: {
    eyebrow: "04 / Capabilities",
    description: "Skills description.",
  },
  contact: {
    eyebrow: "05 / Available for Web Projects",
    description: "Contact description.",
    footerNote: "Built with care",
  },
};

const sampleFeaturedProject = {
  id: "11111111-1111-4111-8111-111111111111",
  slug: "kestrel-build",
  number: "01",
  title: "Kestrel Build",
  category: "B2B COMPANY PROFILE",
  year: "2026",
  description: "Conversion-focused company profile.",
  tags: ["React", "TypeScript"],
  href: "https://kestrel.rushday.dev/",
  image_url: "https://assets.rushday.dev/projects/kestrel.avif",
  media_url: null,
  featured: true,
  theme: "film",
  featured_meta: {
    featuredLabel: "Featured Project",
    linkLabel: "Visit live demo",
    heading: "Kestrel",
    subheading: "Build.",
    duration: "B2B Flagship",
    specs: "React • TypeScript",
    note: "Swiss editorial system.",
    visual: {
      description: "Preview",
      transition: "Concept to Live",
      title: "COMMERCIAL",
      titleAccent: "DESIGN-BUILD",
      steps: ["UI", "Case Studies", "Booking"],
      category: "B2B",
      caption: "Delivered on schedule",
    },
  },
  supporting_meta: null,
  sort_order: 1,
  is_published: true,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

const sampleSupportingProject = {
  id: "22222222-2222-4222-8222-222222222222",
  slug: "orago",
  number: "02",
  title: "Orago",
  category: "E-COMMERCE STOREFRONT",
  year: "2024",
  description: "Organic grocery storefront.",
  tags: ["Next.js", "Supabase"],
  href: "https://orago.rushday.dev/",
  image_url: "https://assets.rushday.dev/projects/orago.avif",
  media_url: null,
  featured: false,
  theme: "ledger",
  featured_meta: null,
  supporting_meta: {
    brief: "Full-stack storefront brief.",
    labels: {
      index: "E-commerce storefront",
      action: "Online store",
      artworkTop: "Orago",
      artworkBottom: "Grocer",
      artworkDescription: "Storefront preview.",
      link: "Visit website",
    },
  },
  sort_order: 2,
  is_published: true,
  created_at: "2026-01-02T00:00:00.000Z",
  updated_at: "2026-01-02T00:00:00.000Z",
};

const sampleSkills = [
  {
    id: "33333333-3333-4333-8333-333333333333",
    slug: "develop",
    number: "01",
    group_name: "Develop",
    items: "React · Next.js · TypeScript",
    summary: "Modern web interfaces.",
    sort_order: 1,
    is_published: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];

// ============================================================================
// Feature #3: SEO Metadata & OpenGraph Sync
// ============================================================================

test("buildSiteMetadata generates dynamic metadata from SiteSettings", () => {
  const metadata = buildSiteMetadata(sampleSettings, "https://rushday.dev");

  assert.equal(metadata.title.default, "Rusydi Ahmad Azwari — Web & Creative Developer");
  assert.equal(metadata.title.template, "%s | Rusydi Ahmad Azwari");
  assert.equal(
    metadata.description,
    "I build company profiles and web applications.",
  );
  assert.equal(metadata.applicationName, "Rusydi Ahmad Azwari");
  assert.equal(metadata.openGraph.siteName, "Rusydi Ahmad Azwari");
  assert.equal(metadata.openGraph.title, metadata.title.default);
  assert.equal(metadata.twitter.description, metadata.description);
  assert.equal(metadata.metadataBase.toString(), "https://rushday.dev/");
});

test("buildSiteMetadata falls back cleanly when name or subtitle are blank", () => {
  const metadata = buildSiteMetadata(
    {
      ...sampleSettings,
      profile: { ...sampleSettings.profile, name: "   ", intro: "  " },
      hero: { ...sampleSettings.hero, subtitle: "   " },
    },
    "https://rushday.dev",
  );

  assert.ok(metadata.title.default.length > 0);
  assert.ok(metadata.description.length > 0);
  assert.ok(metadata.applicationName.length > 0);
});

test("buildOpenGraphModel formats uppercase labels and joins work facts", () => {
  const og = buildOpenGraphModel(sampleSettings, "https://rushday.dev");

  assert.equal(og.name, "RUSYDI AHMAD AZWARI");
  assert.equal(og.hostLabel, "RUSHDAY.DEV");
  assert.equal(og.factsLine, "COMPANY PROFILES / E-COMMERCE / WEB APPS");
  assert.equal(og.headlineTop, "Design meets");
  assert.equal(og.headlineAccent, "delivery.");
});

// ============================================================================
// Feature #4: One-Click JSON Backup Export
// ============================================================================

test("buildCmsBackupPayload builds a versioned snapshot with accurate counts", () => {
  const exportedAt = "2026-12-18T16:15:00.000Z";
  const payload = buildCmsBackupPayload({
    siteUrl: "https://rushday.dev",
    exportedAt,
    settings: sampleSettings,
    projects: [sampleFeaturedProject, sampleSupportingProject],
    skills: sampleSkills,
  });

  assert.equal(payload.schemaVersion, 1);
  assert.equal(payload.exportedAt, exportedAt);
  assert.equal(payload.site, "https://rushday.dev");
  assert.deepEqual(payload.counts, { projects: 2, skills: 1 });
  assert.equal(payload.data.projects.length, 2);
  assert.equal(payload.data.skills.length, 1);

  const json = serializeCmsBackup(payload);
  const reparsed = JSON.parse(json);
  assert.equal(reparsed.schemaVersion, 1);
  assert.equal(reparsed.data.settings.profile.email, "hi@rushday.dev");
});

test("getBackupFilename returns a clean UTC date-stamped filename", () => {
  assert.equal(
    getBackupFilename("2026-12-18T16:15:00.000Z"),
    "rushday-cms-backup-2026-12-18.json",
  );
});

// ============================================================================
// Feature #5: Duplicate Project & Unsaved Changes Guard
// ============================================================================

test("buildDuplicatedProjectPayload demotes featured projects to draft supporting copies with valid supporting_meta", () => {
  const duplicate = buildDuplicatedProjectPayload(sampleFeaturedProject, [
    sampleFeaturedProject,
    sampleSupportingProject,
  ]);

  assert.equal(duplicate.slug, "kestrel-build-copy");
  assert.equal(duplicate.title, "Kestrel Build (Copy)");
  assert.equal(duplicate.number, "03");
  assert.equal(duplicate.sort_order, 3);
  assert.equal(duplicate.featured, false);
  assert.equal(duplicate.theme, "ledger");
  assert.equal(duplicate.is_published, false);
  assert.equal(duplicate.featured_meta, null);
  assert.ok(duplicate.supporting_meta);
  assert.equal(duplicate.supporting_meta.brief, sampleFeaturedProject.description);
  assert.equal(duplicate.supporting_meta.labels.link, "Visit live demo");
  assert.deepEqual(duplicate.tags, ["React", "TypeScript"]);
});

test("buildDuplicatedProjectPayload avoids slug collisions when copies already exist", () => {
  const existing = [
    sampleSupportingProject,
    { ...sampleSupportingProject, id: "a", slug: "orago-copy", sort_order: 3 },
    { ...sampleSupportingProject, id: "b", slug: "orago-copy-2", sort_order: 4 },
  ];

  const duplicate = buildDuplicatedProjectPayload(
    sampleSupportingProject,
    existing,
  );

  assert.equal(duplicate.slug, "orago-copy-3");
  assert.equal(duplicate.sort_order, 5);
  assert.equal(duplicate.number, "05");
  assert.equal(duplicate.is_published, false);
  assert.deepEqual(duplicate.supporting_meta, sampleSupportingProject.supporting_meta);
});

test("hasUnsavedChanges detects nested mutations and ignores key order", () => {
  const a = { profile: { name: "Rusydi", email: "hi@rushday.dev" }, tags: ["a", "b"] };
  const bSameDifferentOrder = {
    tags: ["a", "b"],
    profile: { email: "hi@rushday.dev", name: "Rusydi" },
  };
  const cModified = {
    tags: ["a", "c"],
    profile: { email: "hi@rushday.dev", name: "Rusydi" },
  };

  assert.equal(hasUnsavedChanges(a, bSameDifferentOrder), false);
  assert.equal(hasUnsavedChanges(a, cModified), true);
  assert.equal(
    hasUnsavedChanges({ note: undefined, title: "A" }, { title: "A" }),
    false,
  );
});

test("illustration disclaimer helpers map boolean checkbox state cleanly", () => {
  assert.equal(hasIllustrationDisclaimer(undefined), false);
  assert.equal(hasIllustrationDisclaimer(""), false);
  assert.equal(hasIllustrationDisclaimer("   "), false);
  assert.equal(hasIllustrationDisclaimer("Illustration only"), true);
  assert.equal(
    resolveIllustrationDisclaimer(true),
    ILLUSTRATION_DISCLAIMER_LABEL,
  );
  assert.equal(resolveIllustrationDisclaimer(false), "");
});

