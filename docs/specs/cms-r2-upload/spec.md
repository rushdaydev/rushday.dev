# Feature Spec: Optional Direct Image Upload to Cloudflare R2 from CMS

## 1. Objective & Scope
Allow the authenticated CMS owner to upload project thumbnails (`projects/`) and profile portraits (`media/`) directly to Cloudflare R2 from the CMS editor, while keeping manual URL input and image previews 100% functional when R2 API environment variables are not yet configured.

## 2. Requirements & Graceful Fallback
1. **Zero-Config Safe Deploy**:
   - Server reads `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, and `R2_PUBLIC_BASE_URL` (falling back to `NEXT_PUBLIC_ASSET_BASE_URL` for the public base URL).
   - When any required R2 credential is missing or invalid, `isR2Configured()` returns `false`.
   - CMS pages pass `r2UploadEnabled` from Server Components to Client editors.
   - When disabled, manual URL inputs and image previews work identically to before without errors; upload button renders as inactive with clear hint text.
2. **File & Security Validation**:
   - Protected by `requireCmsOwner()` (CMS host check, optional Cloudflare Access JWT verification, Supabase authenticated user, `CMS_OWNER_USER_ID` check).
   - CSRF check on `POST /cms/api/upload`: requires `X-Requested-With: rushday-cms` and same-host `Origin` when present.
   - Folder restricted to strict allowlist: `"projects" | "media"`.
   - Allowed formats: `image/avif`, `image/webp`, `image/png`, `image/jpeg` (SVG explicitly blocked).
   - Magic-byte inspection validates actual binary headers match an allowed image format.
   - Maximum file size: 4 MB (`4 * 1024 * 1024` bytes); rejects 0-byte uploads.
   - Safe deterministic/unique key generation: `<folder>/<sanitized-name>-<random-hex>.<ext>` (prevents path traversal and filename collisions).
3. **Zero-Dependency S3/R2 SigV4 Upload**:
   - Uses Node.js built-in `node:crypto` (`AWS4-HMAC-SHA256`) and native `fetch` against `https://<accountId>.r2.cloudflarestorage.com/<bucket>/<key>` (no external AWS SDK dependency).
   - Sets `Cache-Control: public, max-age=31536000, immutable` and validated `Content-Type`.
   - Returns `{ ok: true, data: { url, key } }` which auto-populates the CMS URL field and immediately updates the live preview.
