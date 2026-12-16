# R2 portfolio asset inventory

Status: the R2 bucket and custom domain are provisioned. The production asset host is `https://assets.rushday.dev`. The avatar is uploaded and verified at its versioned key; the app uses that public URL when configured and keeps the local source as a fallback.

## Current Cloudflare state

- Active bucket: `rushdaydev-assets` (APAC, Standard storage, default jurisdiction).
- Final bucket name: `rushdaydev-assets`. The app uses the custom domain, so the bucket name is not part of public asset URLs.
- Custom domain: `assets.rushday.dev`, enabled with active ownership and SSL.
- `media/avatar.a61dd48cdb14.jpg` is publicly reachable (HTTP 200) with `Content-Type: image/jpeg` and `Cache-Control: public, max-age=31536000, immutable`.
- `projects/explainer-engine-showreel.avif` is publicly reachable (HTTP 200) with `Content-Type: image/avif` (26,043 bytes).
- `projects/explainer-engine-showreel.mp4` is publicly reachable (HTTP 200) with `Content-Type: video/mp4` and `Cache-Control: public, max-age=31536000, immutable` (the legacy unversioned `fiverr-showreel-16x9.mp4` remains at the bucket root).
- `projects/internal-business-app.avif` is publicly reachable (HTTP 200) with `Content-Type: image/avif` (14,246 bytes).

Object keys below include the first 12 characters of each source file SHA-256 to avoid overwriting published objects. Keep the source files in `public/` as backups.

| Local path                                  | Proposed R2 key                           | MIME type    |             Size |  Dimensions | References / rendering                                                                     | Migration status                                          |
| ------------------------------------------- | ----------------------------------------- | ------------ | ---------------: | ----------: | ------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| `public/media/avatar.jpg`                   | `media/avatar.a61dd48cdb14.jpg`           | `image/jpeg` |    796,906 bytes | 1024 × 1024 | `src/components/About.tsx`, `next/image` (`fill`, responsive `sizes`)                      | Uploaded and public URL verified; local fallback retained |
| `public/media/explainer-engine-poster.avif` | `projects/explainer-engine-showreel.avif` | `image/avif` |     26,043 bytes |  1280 × 769 | `src/components/work/components/FeaturedVisual.tsx`, static `next/image` thumbnail         | Uploaded and public URL verified; local fallback retained |
| `public/media/fiverr-showreel-16x9.mp4`     | `projects/explainer-engine-showreel.mp4`  | `video/mp4`  | 10,351,038 bytes | 1920 × 1080 | `src/components/work/components/FeaturedVisual.tsx`, click-to-play `<video>` player        | Uploaded and public URL verified; local fallback retained |
| `public/media/internal-business-app.avif`   | `projects/internal-business-app.avif`     | `image/avif` |     14,246 bytes |  1280 × 720 | `src/components/work/components/ProjectRow.tsx`, `next/image` with illustration disclaimer | Uploaded and public URL verified; local fallback retained |

## Keep in the repository

- `src/app/opengraph-image.tsx`: generated Open Graph image, not a static file.
- `src/app/icon.svg`: application icon.
- `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg`: small SVG starter assets; no references found in `src`.
- `src/app/globals.css`: inline SVG noise data URI, part of the application UI.
- Application fonts are managed by `next/font`; no standalone public font files were found.

No other project screenshots, Playground visuals, or public downloadable documents were found under `public/`.

## Upload metadata

For new versioned objects, use the matching MIME type and `Cache-Control: public, max-age=31536000, immutable`. Do not apply that immutable policy to unversioned filenames. Verify both object metadata and public HTTPS delivery before changing any app reference.
