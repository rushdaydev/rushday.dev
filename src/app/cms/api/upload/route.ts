import { NextResponse, type NextRequest } from "next/server";
import {
  buildR2ObjectKey,
  getR2Config,
  isAllowedR2Folder,
  MAX_R2_UPLOAD_BYTES,
  uploadBytesToR2,
  validateR2UploadFile,
} from "@/lib/cms/r2";
import { normalizeHost } from "@/lib/supabase/config";
import { requireCmsOwner } from "@/lib/supabase/server";

const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: PRIVATE_HEADERS });
}

function isSameOriginRequest(request: NextRequest): boolean {
  if (request.headers.get("x-requested-with") !== "rushday-cms") {
    return false;
  }

  const originHeader = request.headers.get("origin");
  if (!originHeader) {
    return true;
  }

  const requestHost = normalizeHost(
    request.headers.get("x-forwarded-host") ?? request.headers.get("host"),
  );
  if (!requestHost) return false;

  try {
    const originHost = normalizeHost(new URL(originHeader).host);
    return originHost === requestHost;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ ok: false, error: "Invalid request origin." }, 403);
  }

  const auth = await requireCmsOwner();
  if (!auth.authenticated) {
    const status = auth.reason === "unauthenticated" ? 401 : 403;
    return jsonResponse({ ok: false, error: auth.message }, status);
  }

  const r2Config = getR2Config();
  if (!r2Config) {
    return jsonResponse(
      {
        ok: false,
        error:
          "Cloudflare R2 upload is not configured yet. Add R2 environment variables or paste an image URL manually.",
      },
      503,
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse(
      { ok: false, error: "Invalid multipart form data." },
      400,
    );
  }

  const file = formData.get("file");
  const rawFolder = String(formData.get("folder") ?? "projects").trim();
  const slugHint = String(formData.get("slug") ?? "").trim();

  if (!isAllowedR2Folder(rawFolder)) {
    return jsonResponse({ ok: false, error: "Invalid upload folder." }, 400);
  }

  if (!(file instanceof File)) {
    return jsonResponse({ ok: false, error: "No image file provided." }, 400);
  }

  if (file.size === 0) {
    return jsonResponse({ ok: false, error: "File is empty." }, 400);
  }

  if (file.size > MAX_R2_UPLOAD_BYTES) {
    return jsonResponse(
      {
        ok: false,
        error:
          "File exceeds the 4 MB upload limit. Optimize to AVIF/WebP first.",
      },
      413,
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const validation = validateR2UploadFile({
    bytes,
    declaredType: file.type,
  });

  if (!validation.ok) {
    return jsonResponse({ ok: false, error: validation.error }, 400);
  }

  const objectKey = buildR2ObjectKey({
    folder: rawFolder,
    fileName: slugHint || file.name,
    extension: validation.extension,
  });

  const uploadResult = await uploadBytesToR2({
    config: r2Config,
    objectKey,
    body: bytes,
    contentType: validation.mimeType,
  });

  if (!uploadResult.ok) {
    return jsonResponse({ ok: false, error: uploadResult.error }, 502);
  }

  return jsonResponse({
    ok: true,
    data: {
      url: uploadResult.url,
      key: uploadResult.key,
    },
  });
}
