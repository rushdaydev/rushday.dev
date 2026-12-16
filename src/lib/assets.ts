function normalizePath(path: string, label: string): string {
  const trimmedPath = path.trim();

  if (!trimmedPath) {
    throw new Error(`${label} cannot be empty.`);
  }

  if (trimmedPath.includes("\\")) {
    throw new Error(`${label} cannot contain backslashes.`);
  }

  const segments = trimmedPath.split("/").filter(Boolean);

  if (segments.length === 0) {
    throw new Error(`${label} cannot be empty.`);
  }

  if (segments.some((segment) => segment === "." || segment === "..")) {
    throw new Error(`${label} cannot contain "." or ".." path segments.`);
  }

  return segments.join("/");
}

function normalizeLocalFallback(path: `/${string}`): string {
  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new Error("A local asset fallback must be a root-relative path.");
  }

  if (/[?#]/.test(path)) {
    throw new Error(
      "A local asset fallback cannot contain a query or fragment.",
    );
  }

  return `/${normalizePath(path, "A local asset fallback")}`;
}

/**
 * Builds a public R2 asset URL, falling back to a local public path when the
 * asset base URL has not been configured yet.
 */
export function assetUrl(
  objectKey: string,
  localFallback?: `/${string}`,
): string {
  const normalizedObjectKey = normalizePath(objectKey, "An R2 object key");
  const configuredAssetBaseUrl = process.env.NEXT_PUBLIC_ASSET_BASE_URL?.trim();
  const normalizedAssetBaseUrl = configuredAssetBaseUrl?.replace(/\/+$/, "");

  if (!normalizedAssetBaseUrl) {
    if (localFallback) {
      return normalizeLocalFallback(localFallback);
    }

    throw new Error(
      "NEXT_PUBLIC_ASSET_BASE_URL is required when no local asset fallback is provided.",
    );
  }

  return `${normalizedAssetBaseUrl}/${normalizedObjectKey}`;
}
