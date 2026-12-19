import assert from "node:assert/strict";
import test from "node:test";
import {
  buildR2ObjectKey,
  buildR2PublicUrl,
  buildR2PutRequest,
  detectImageFormat,
  getR2Config,
  isR2Configured,
  MAX_R2_UPLOAD_BYTES,
  validateR2UploadFile,
} from "./r2.ts";

const VALID_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);
const VALID_JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const VALID_WEBP = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);
const VALID_AVIF = new Uint8Array([
  0x00, 0x00, 0x00, 0x1c, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66,
  0x00, 0x00, 0x00, 0x00,
]);
const FAKE_SVG = new TextEncoder().encode("<svg onload=alert(1)></svg>");

test("getR2Config returns null and isR2Configured returns false when env vars are missing", () => {
  assert.equal(getR2Config({}), null);
  assert.equal(isR2Configured({}), false);
  assert.equal(
    getR2Config({
      R2_ACCOUNT_ID: "abc123456789",
      R2_ACCESS_KEY_ID: "key",
      // missing secret & bucket
    }),
    null,
  );
});

test("getR2Config validates account ID, bucket name, and falls back to NEXT_PUBLIC_ASSET_BASE_URL", () => {
  const valid = getR2Config({
    R2_ACCOUNT_ID: "a1b2c3d4e5f60718",
    R2_ACCESS_KEY_ID: "access-key-test",
    R2_SECRET_ACCESS_KEY: "secret-key-test",
    R2_BUCKET_NAME: "rushday-assets",
    NEXT_PUBLIC_ASSET_BASE_URL: "https://assets.rushday.dev/",
  });

  assert.ok(valid);
  assert.equal(valid.publicBaseUrl, "https://assets.rushday.dev");
  assert.equal(valid.bucketName, "rushday-assets");

  // Rejects invalid account ID or non-HTTPS public URL
  assert.equal(
    getR2Config({
      R2_ACCOUNT_ID: "evil.com/path",
      R2_ACCESS_KEY_ID: "access",
      R2_SECRET_ACCESS_KEY: "secret",
      R2_BUCKET_NAME: "rushday-assets",
      R2_PUBLIC_BASE_URL: "https://assets.rushday.dev",
    }),
    null,
  );
  assert.equal(
    getR2Config({
      R2_ACCOUNT_ID: "a1b2c3d4e5f60718",
      R2_ACCESS_KEY_ID: "access",
      R2_SECRET_ACCESS_KEY: "secret",
      R2_BUCKET_NAME: "rushday-assets",
      R2_PUBLIC_BASE_URL: "http://assets.rushday.dev",
    }),
    null,
  );
});

test("detectImageFormat verifies magic bytes for PNG, JPEG, WebP, AVIF and rejects SVG", () => {
  assert.deepEqual(detectImageFormat(VALID_PNG), {
    mimeType: "image/png",
    extension: "png",
  });
  assert.deepEqual(detectImageFormat(VALID_JPEG), {
    mimeType: "image/jpeg",
    extension: "jpg",
  });
  assert.deepEqual(detectImageFormat(VALID_WEBP), {
    mimeType: "image/webp",
    extension: "webp",
  });
  assert.deepEqual(detectImageFormat(VALID_AVIF), {
    mimeType: "image/avif",
    extension: "avif",
  });
  assert.equal(detectImageFormat(FAKE_SVG), null);
});

test("validateR2UploadFile enforces size limits, allowed types, and magic bytes", () => {
  const okResult = validateR2UploadFile({
    bytes: VALID_AVIF,
    declaredType: "image/avif",
  });
  assert.equal(okResult.ok, true);
  if (okResult.ok) {
    assert.equal(okResult.mimeType, "image/avif");
    assert.equal(okResult.extension, "avif");
  }

  // Rejects empty file
  const empty = validateR2UploadFile({
    bytes: new Uint8Array(0),
    declaredType: "image/png",
  });
  assert.equal(empty.ok, false);

  // Rejects spoofed PNG containing SVG bytes
  const spoofed = validateR2UploadFile({
    bytes: FAKE_SVG,
    declaredType: "image/png",
  });
  assert.equal(spoofed.ok, false);

  // Rejects oversized file
  const tooLarge = validateR2UploadFile({
    bytes: new Uint8Array(MAX_R2_UPLOAD_BYTES + 1),
    declaredType: "image/png",
  });
  assert.equal(tooLarge.ok, false);
});

test("buildR2ObjectKey sanitizes filenames and prevents path traversal", () => {
  const key = buildR2ObjectKey({
    folder: "projects",
    fileName: "../../My Cover Image (Final)!.PNG",
    extension: "png",
    suffix: "a1b2c3d4",
  });
  assert.equal(key, "projects/my-cover-image-final-a1b2c3d4.png");

  const fallbackKey = buildR2ObjectKey({
    folder: "media",
    fileName: "....",
    extension: "webp",
    suffix: "deadbeef",
  });
  assert.equal(fallbackKey, "media/asset-deadbeef.webp");

  assert.equal(
    buildR2PublicUrl("https://assets.rushday.dev/", key),
    "https://assets.rushday.dev/projects/my-cover-image-final-a1b2c3d4.png",
  );
});

test("buildR2PutRequest signs a valid AWS4-HMAC-SHA256 PUT request for Cloudflare R2", () => {
  const config = getR2Config({
    R2_ACCOUNT_ID: "a1b2c3d4e5f60718",
    R2_ACCESS_KEY_ID: "AKIAEXAMPLE",
    R2_SECRET_ACCESS_KEY: "secret-example-value",
    R2_BUCKET_NAME: "rushday-assets",
    R2_PUBLIC_BASE_URL: "https://assets.rushday.dev",
  });
  assert.ok(config);

  const req = buildR2PutRequest({
    config,
    objectKey: "projects/demo-12345678.avif",
    body: VALID_AVIF,
    contentType: "image/avif",
    now: new Date("2026-12-18T12:00:00.000Z"),
  });

  assert.equal(
    req.url,
    "https://a1b2c3d4e5f60718.r2.cloudflarestorage.com/rushday-assets/projects/demo-12345678.avif",
  );
  assert.equal(req.headers["content-type"], "image/avif");
  assert.equal(req.headers["x-amz-date"], "20261218T120000Z");
  assert.match(
    req.headers.authorization,
    /^AWS4-HMAC-SHA256 Credential=AKIAEXAMPLE\/20261218\/auto\/s3\/aws4_request, SignedHeaders=cache-control;content-type;host;x-amz-content-sha256;x-amz-date, Signature=[0-9a-f]{64}$/,
  );
});
