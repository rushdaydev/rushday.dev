# R2 portfolio asset inventory

Status: preparation only. The Cloudflare bucket and custom domain have not been created, and no remote objects have been uploaded or verified. Local references remain active.

Object keys below include the first 12 characters of each source file SHA-256 to avoid overwriting published objects. Keep the source files in `public/` as backups.

| Local path | Proposed R2 key | MIME type | Size | Dimensions | References / rendering | Migration status |
| --- | --- | --- | ---: | --- | --- | --- |
| `public/media/avatar.jpg` | `media/avatar.a61dd48cdb14.jpg` | `image/jpeg` | 796,906 bytes | 1024 × 1024 | `src/components/About.tsx`, `next/image` (`fill`, responsive `sizes`) | Candidate; local path remains in use |
| `public/media/fiverr-showreel-poster.png` | `media/fiverr-showreel-poster.5be5e5cfbe4d.png` | `image/png` | 1,252,609 bytes | 1280 × 769 | `src/lib/content.ts` data field only; not currently rendered | Candidate; local source retained |
| `public/media/fiverr-showreel-16x9.mp4` | `media/fiverr-showreel-16x9.674e7153ed88.mp4` | `video/mp4` | 10,351,038 bytes | Not inspected | `src/lib/content.ts` data field only; not currently rendered | Candidate; local source retained |

## Keep in the repository

- `src/app/opengraph-image.tsx`: generated Open Graph image, not a static file.
- `src/app/icon.svg`: application icon.
- `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg`: small SVG starter assets; no references found in `src`.
- `src/app/globals.css`: inline SVG noise data URI, part of the application UI.
- Application fonts are managed by `next/font`; no standalone public font files were found.

No other project screenshots, Playground visuals, or public downloadable documents were found under `public/`.

## Upload metadata

After verifying each object at `https://assets.rushday.dev`, upload versioned keys with the matching MIME type and `Cache-Control: public, max-age=31536000, immutable`. Do not apply that immutable policy to unversioned keys.
