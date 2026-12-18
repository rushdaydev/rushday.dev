export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

  return {
    url,
    anonKey,
    isConfigured: Boolean(url && anonKey),
  };
}

export function getCmsHost(): string {
  return (process.env.CMS_HOST?.trim() || "cms.rushday.dev").toLowerCase();
}

export function getCmsOwnerUserId(): string {
  return process.env.CMS_OWNER_USER_ID?.trim() ?? "";
}

export function normalizeHost(rawHost: string | null | undefined): string {
  if (!rawHost) return "";
  // Strip comma-separated proxy chains (take first) and port number
  const firstHost = rawHost.split(",")[0]?.trim() ?? "";
  return firstHost.replace(/:\d+$/, "").toLowerCase();
}

export function getAllowedCmsHosts(): string[] {
  const primaryHost = getCmsHost();
  const extraHosts = (process.env.CMS_ALLOWED_HOSTS ?? "")
    .split(",")
    .map((host) => normalizeHost(host))
    .filter(Boolean);

  const localHosts =
    process.env.NODE_ENV !== "production"
      ? ["cms.localhost", "cms.127.0.0.1"]
      : [];

  return Array.from(new Set([primaryHost, ...extraHosts, ...localHosts]));
}

export function isCmsHost(rawHost: string | null | undefined): boolean {
  const normalized = normalizeHost(rawHost);
  if (!normalized) return false;
  return getAllowedCmsHosts().includes(normalized);
}

/**
 * Validates that a user-supplied URL or asset path is safe to render in href/src.
 * Allows https://, http://, root-relative /path, or R2 object key (e.g. media/avatar.jpg).
 * Explicitly blocks javascript:, data:, vbscript:, and protocol-relative // URLs.
 */
export function isSafeLinkUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("//")) return false;
  if (trimmed.startsWith("/")) return !/[\s\r\n]/.test(trimmed);

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isSafeMediaReference(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("//")) return false;
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return false;

  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return isSafeLinkUrl(trimmed);
  }

  if (trimmed.startsWith("/")) {
    return !trimmed.includes("..") && !/[\s\r\n]/.test(trimmed);
  }

  // Relative R2 object key such as "media/avatar.a61dd48cdb14.jpg"
  return (
    !trimmed.includes("\\") &&
    !trimmed.includes("..") &&
    !trimmed.includes(":") &&
    !/[\s\r\n]/.test(trimmed)
  );
}
