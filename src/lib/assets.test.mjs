import assert from "node:assert/strict";
import test from "node:test";
import { assetUrl } from "./assets.ts";

function withAssetBaseUrl(value, run) {
  const previousValue = process.env.NEXT_PUBLIC_ASSET_BASE_URL;

  if (value === undefined) {
    delete process.env.NEXT_PUBLIC_ASSET_BASE_URL;
  } else {
    process.env.NEXT_PUBLIC_ASSET_BASE_URL = value;
  }

  try {
    run();
  } finally {
    if (previousValue === undefined) {
      delete process.env.NEXT_PUBLIC_ASSET_BASE_URL;
    } else {
      process.env.NEXT_PUBLIC_ASSET_BASE_URL = previousValue;
    }
  }
}

test("builds an asset URL from the configured base URL", () => {
  withAssetBaseUrl("https://assets.rushday.dev", () => {
    assert.equal(
      assetUrl("media/project-cover.jpg"),
      "https://assets.rushday.dev/media/project-cover.jpg",
    );
  });
});

test("normalizes trailing base slashes and repeated object-key slashes", () => {
  withAssetBaseUrl("https://assets.rushday.dev///", () => {
    assert.equal(
      assetUrl("//media///project-cover.jpg//"),
      "https://assets.rushday.dev/media/project-cover.jpg",
    );
  });
});

test("rejects empty and whitespace-only object keys", () => {
  withAssetBaseUrl("https://assets.rushday.dev", () => {
    assert.throws(() => assetUrl(""), /cannot be empty/);
    assert.throws(() => assetUrl("   "), /cannot be empty/);
    assert.throws(() => assetUrl(" /// "), /cannot be empty/);
  });
});

test("rejects dot segments and backslashes in object keys", () => {
  withAssetBaseUrl("https://assets.rushday.dev", () => {
    assert.throws(() => assetUrl("./media/file.jpg"), /path segments/);
    assert.throws(() => assetUrl("../private/file.jpg"), /path segments/);
    assert.throws(
      () => assetUrl("media/../../other/file.jpg"),
      /path segments/,
    );
    assert.throws(() => assetUrl("media\\private\\file.jpg"), /backslashes/);
  });
});

test("uses a normalized local fallback when the base URL is missing", () => {
  withAssetBaseUrl(undefined, () => {
    assert.equal(
      assetUrl("media/project-cover.jpg", "/media//project-cover.jpg/"),
      "/media/project-cover.jpg",
    );
  });
});

test("rejects unsafe local fallbacks", () => {
  withAssetBaseUrl(undefined, () => {
    assert.throws(
      () => assetUrl("media/file.jpg", "/media/../private.jpg"),
      /path segments/,
    );
    assert.throws(
      () => assetUrl("media/file.jpg", "//example.com/file.jpg"),
      /root-relative path/,
    );
    assert.throws(
      () => assetUrl("media/file.jpg", "/media\\private.jpg"),
      /backslashes/,
    );
    assert.throws(
      () => assetUrl("media/file.jpg", "/media/file.jpg?download=1"),
      /query or fragment/,
    );
  });
});

test("requires a base URL when no local fallback is provided", () => {
  withAssetBaseUrl(undefined, () => {
    assert.throws(
      () => assetUrl("media/project-cover.jpg"),
      /NEXT_PUBLIC_ASSET_BASE_URL/,
    );
  });
});
