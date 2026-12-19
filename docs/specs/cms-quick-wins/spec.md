# CMS Quick Wins Specification (SEO Sync, JSON Backup, Duplicate & Unsaved Guard)

## 1. Goal & Scope

Enhance the existing personal CMS (`cms.rushday.dev`) and public portfolio (`rushday.dev`) with three pragmatic, low-complexity improvements:

1. **Dynamic SEO Metadata & OpenGraph Sync**: Derive root `<title>`, `<meta name="description">`, OpenGraph, Twitter metadata, and the generated `/opengraph-image` card from live cached Supabase `site_settings` (with graceful static fallback).
2. **One-Click JSON Backup Export**: Allow the authenticated CMS owner to export a structured, versioned JSON snapshot of `site_settings`, `projects`, and `skills` directly from the studio Overview.
3. **Duplicate Project & Unsaved Changes Guard**:
   - Duplicate any existing project (featured or supporting) into a safe unpublished supporting draft with a unique slug and incremented sort order.
   - Detect unsaved form modifications in CMS editors (`SiteSettingsEditor`, `ProjectsManager`, `SkillsManager`) and guard against accidental dismissal or tab close without using browser `window.alert`/`window.confirm`.

### Out of Scope
- Automated scheduled backups or JSON restore/import UI.
- Direct R2 binary file upload.
- Next.js Draft Mode live preview routes.

---

## 2. Data & Types

### Backup Payload (`CmsBackupPayload`)
- `schemaVersion: 1`
- `exportedAt: string` (ISO 8601 UTC timestamp)
- `site: string` (canonical site URL)
- `counts: { projects: number; skills: number }`
- `data: { settings: SiteSettings; projects: CmsProjectRecord[]; skills: CmsSkillRecord[] }`

### Duplicated Project Insert Shape (`DuplicatedProjectPayload`)
- Matches `projects` table insert columns: `slug`, `number`, `title`, `category`, `year`, `description`, `tags`, `href`, `image_url`, `media_url`, `featured: false`, `theme: "ledger"`, `featured_meta: null`, `supporting_meta: SupportingProjectMeta`, `sort_order`, `is_published: false`.

### OpenGraph View Model (`OpenGraphModel`)
- `name: string`
- `roleLabel: string`
- `headlineTop: string`
- `headlineAccent: string`
- `hostLabel: string`
- `factsLine: string`

---

## 3. Edge Cases & Error States

- **Missing / blank settings fields**: Fall back cleanly to `defaultSiteSettings` values so metadata and OpenGraph never render blank titles or broken URLs.
- **Duplicate slug collisions**: Repeatedly duplicating the same project appends `-copy`, `-copy-2`, `-copy-3`, etc., guaranteed unique against all existing slugs.
- **Duplicating a featured project**: Always demotes the clone to `featured: false`, `theme: "ledger"`, `is_published: false`, and synthesizes valid `supporting_meta` when the source lacks one so the single-featured database constraint is never violated.
- **Unauthorized backup / duplicate calls**: Server Actions must verify `requireCmsOwner()` and return `{ ok: false, error }` without leaking data.
- **Deep equality for dirty state**: Property insertion order differences in plain objects must not trigger false-positive unsaved changes.

---

## 4. Acceptance Criteria

1. `buildSiteMetadata(settings, siteUrl)` builds dynamic title, description, canonical, OpenGraph, and Twitter metadata using `settings.profile` and falls back safely when fields are blank.
2. `buildOpenGraphModel(settings, siteUrl)` produces formatted uppercase header/footer metadata and clean headline text from `settings`.
3. `buildCmsBackupPayload(...)` and `getBackupFilename(...)` produce a valid version-1 snapshot with accurate counts and `rushday-cms-backup-YYYY-MM-DD.json` filename.
4. `buildDuplicatedProjectPayload(source, existing)` generates a unique slug, incremented number/sort order, draft & non-featured flags, and valid `supporting_meta` even when cloning a featured project.
5. `hasUnsavedChanges(a, b)` accurately detects nested changes and ignores object key ordering differences.
6. All unit tests pass before UI/route integration, and `tsc --noEmit`, `npm run lint`, and `npm run build` succeed with zero errors.
