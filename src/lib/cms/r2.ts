import { createHash, createHmac, randomBytes } from "node:crypto";

export const MAX_R2_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (safe under Vercel 4.5 MB body limit)

export type R2UploadFolder = "projects" | "media";

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicBaseUrl: string;
}

export interface DetectedImageFormat {
  mimeType: "image/avif" | "image/webp" | "image/png" | "image/jpeg";
  extension: "avif" | "webp" | "png" | "jpg";
}

export type R2FileValidationResult =
  | {
      ok: true;
      mimeType: DetectedImageFormat["mimeType"];
      extension: DetectedImageFormat["extension"];
    }
  | {
      ok: false;
      error: string;
    };

const ACCOUNT_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;
const BUCKET_NAME_REGEX = /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/;
const ALLOWED_DECLARED_TYPES = new Set([
  "image/avif",
  "image/webp",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "",
]);

function normalizeHttpsBaseUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password || parsed.search || parsed.hash) {
      return null;
    }
    return parsed.toString().replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export function getR2Config(
  env: Record<string, string | undefined> = process.env,
): R2Config | null {
  const accountId = env.R2_ACCOUNT_ID?.trim() ?? "";
  const accessKeyId = env.R2_ACCESS_KEY_ID?.trim() ?? "";
  const secretAccessKey = env.R2_SECRET_ACCESS_KEY?.trim() ?? "";
  const bucketName = env.R2_BUCKET_NAME?.trim().toLowerCase() ?? "";
  const rawPublicBase =
    env.R2_PUBLIC_BASE_URL?.trim() || env.NEXT_PUBLIC_ASSET_BASE_URL?.trim() || "";

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
    return null;
  }

  if (!ACCOUNT_ID_REGEX.test(accountId) || !BUCKET_NAME_REGEX.test(bucketName)) {
    return null;
  }

  const publicBaseUrl = normalizeHttpsBaseUrl(rawPublicBase);
  if (!publicBaseUrl) {
    return null;
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicBaseUrl,
  };
}

export function isR2Configured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return getR2Config(env) !== null;
}

export function isAllowedR2Folder(value: string): value is R2UploadFolder {
  return value === "projects" || value === "media";
}

export function detectImageFormat(bytes: Uint8Array): DetectedImageFormat | null {
  if (bytes.length < 4) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mimeType: "image/png", extension: "png" };
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mimeType: "image/webp", extension: "webp" };
  }

  // AVIF (ISO BMFF): ....ftyp(avif|avis|mif1)
  if (
    bytes.length >= 12 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    const headerAscii = Buffer.from(
      bytes.subarray(8, Math.min(bytes.length, 32)),
    ).toString("ascii");
    if (
      headerAscii.includes("avif") ||
      headerAscii.includes("avis") ||
      headerAscii.includes("mif1")
    ) {
      return { mimeType: "image/avif", extension: "avif" };
    }
  }

  return null;
}

export function validateR2UploadFile(input: {
  bytes: Uint8Array;
  declaredType?: string;
}): R2FileValidationResult {
  const { bytes, declaredType = "" } = input;

  if (bytes.byteLength === 0) {
    return { ok: false, error: "File is empty." };
  }

  if (bytes.byteLength > MAX_R2_UPLOAD_BYTES) {
    return {
      ok: false,
      error: "File exceeds the 4 MB upload limit. Optimize to AVIF/WebP first.",
    };
  }

  const normalizedDeclared = declaredType.trim().toLowerCase();
  if (!ALLOWED_DECLARED_TYPES.has(normalizedDeclared)) {
    return {
      ok: false,
      error: "Only AVIF, WebP, PNG, and JPEG images are supported.",
    };
  }

  const detected = detectImageFormat(bytes);
  if (!detected) {
    return {
      ok: false,
      error: "Unsupported or corrupted image file. Use AVIF, WebP, PNG, or JPEG.",
    };
  }

  return {
    ok: true,
    mimeType: detected.mimeType,
    extension: detected.extension,
  };
}

export function buildR2ObjectKey(input: {
  folder: R2UploadFolder;
  fileName: string;
  extension: DetectedImageFormat["extension"];
  suffix?: string;
}): string {
  const withoutDirs = input.fileName.split(/[\\/]/).pop() ?? "";
  const withoutExt = withoutDirs.replace(/\.[^.]+$/, "");
  const safeStem =
    withoutExt
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "asset";

  const hexSuffix =
    input.suffix?.replace(/[^a-z0-9]/gi, "").toLowerCase() ||
    randomBytes(4).toString("hex");

  return `${input.folder}/${safeStem}-${hexSuffix}.${input.extension}`;
}

export function buildR2PublicUrl(publicBaseUrl: string, objectKey: string): string {
  const normalizedBase = publicBaseUrl.trim().replace(/\/+$/, "");
  const normalizedKey = objectKey.trim().replace(/^\/+/, "");
  return `${normalizedBase}/${normalizedKey}`;
}

function sha256Hex(data: string | Uint8Array): string {
  return createHash("sha256").update(data).digest("hex");
}

function hmacSha256(key: string | Buffer, data: string): Buffer {
  return createHmac("sha256", key).update(data, "utf8").digest();
}

function encodeR2Path(path: string): string {
  return path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export function buildR2PutRequest(input: {
  config: R2Config;
  objectKey: string;
  body: Uint8Array;
  contentType: string;
  cacheControl?: string;
  now?: Date;
}): {
  url: string;
  headers: Record<string, string>;
} {
  const { config, objectKey, body, contentType } = input;
  const cacheControl =
    input.cacheControl ?? "public, max-age=31536000, immutable";
  const now = input.now ?? new Date();

  const amzDate = now
    .toISOString()
    .replace(/[:-]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
  const dateStamp = amzDate.slice(0, 8);
  const region = "auto";
  const service = "s3";

  const host = `${config.accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encodeR2Path(config.bucketName)}/${encodeR2Path(objectKey)}`;
  const payloadHash = sha256Hex(body);

  const canonicalHeadersMap: Record<string, string> = {
    "cache-control": cacheControl,
    "content-type": contentType,
    host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };

  const sortedHeaderKeys = Object.keys(canonicalHeadersMap).sort();
  const canonicalHeaders = sortedHeaderKeys
    .map((key) => `${key}:${canonicalHeadersMap[key].trim()}\n`)
    .join("");
  const signedHeaders = sortedHeaderKeys.join(";");

  const canonicalRequest = [
    "PUT",
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  const authorization = `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return {
    url: `https://${host}${canonicalUri}`,
    headers: {
      authorization,
      "cache-control": cacheControl,
      "content-type": contentType,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
    },
  };
}

export async function uploadBytesToR2(input: {
  config: R2Config;
  objectKey: string;
  body: Uint8Array;
  contentType: string;
}): Promise<{ ok: true; url: string; key: string } | { ok: false; error: string }> {
  const { url, headers } = buildR2PutRequest(input);

  try {
    const response = await fetch(url, {
      method: "PUT",
      headers,
      body: Buffer.from(input.body),
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        ok: false,
        error: `Cloudflare R2 upload failed (HTTP ${response.status}). Check R2 credentials and bucket permissions.`,
      };
    }

    return {
      ok: true,
      url: buildR2PublicUrl(input.config.publicBaseUrl, input.objectKey),
      key: input.objectKey,
    };
  } catch {
    return {
      ok: false,
      error: "Unable to reach Cloudflare R2 endpoint. Try again later.",
    };
  }
}
