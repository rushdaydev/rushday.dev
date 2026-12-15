const configuredAssetBaseUrl = process.env.NEXT_PUBLIC_ASSET_BASE_URL?.trim();
const normalizedAssetBaseUrl = configuredAssetBaseUrl?.replace(/\/+$/, "");

function normalizePath(path: string): string {
  return path
    .split("/")
    .filter(Boolean)
    .join("/");
}

/**
 * Builds a public R2 asset URL, falling back to a local public path when the
 * asset base URL has not been configured yet.
 */
export function assetUrl(objectKey: string, localFallback?: `/${string}`): string {
  const normalizedObjectKey = normalizePath(objectKey);

  if (!normalizedObjectKey) {
    throw new Error("An R2 object key is required to build an asset URL.");
  }

  if (!normalizedAssetBaseUrl) {
    if (localFallback) {
      return `/${normalizePath(localFallback)}`;
    }

    throw new Error(
      "NEXT_PUBLIC_ASSET_BASE_URL is required when no local asset fallback is provided.",
    );
  }

  return `${normalizedAssetBaseUrl}/${normalizedObjectKey}`;
}
