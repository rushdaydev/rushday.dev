import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { io } from "next/cache";
import { cookies, headers } from "next/headers";
import { getCmsOwnerUserId, getSupabaseEnv, isCmsHost } from "./config";

const CF_TEAM_DOMAIN_PATTERN = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.cloudflareaccess\.com$/i;

interface CloudflareJwk {
  kid?: string;
  kty: string;
  n?: string;
  e?: string;
  alg?: string;
}

let cachedCfCerts: {
  domain: string;
  keys: CloudflareJwk[];
  expiresAt: number;
} | null = null;

function decodeBase64Url(input: string): Uint8Array<ArrayBuffer> {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padding = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + "=".repeat(padding);
  const decoded = Buffer.from(padded, "base64");
  const buffer = new ArrayBuffer(decoded.length);
  const bytes = new Uint8Array(buffer);
  bytes.set(decoded);
  return bytes;
}

async function getCloudflareAccessKeys(
  teamDomain: string,
): Promise<CloudflareJwk[]> {
  if (
    cachedCfCerts &&
    cachedCfCerts.domain === teamDomain &&
    Date.now() < cachedCfCerts.expiresAt
  ) {
    return cachedCfCerts.keys;
  }

  const response = await fetch(
    `https://${teamDomain}/cdn-cgi/access/certs`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch Cloudflare Access signing certificates.");
  }

  const payload = (await response.json()) as { keys?: CloudflareJwk[] };
  const keys = Array.isArray(payload.keys) ? payload.keys : [];

  cachedCfCerts = {
    domain: teamDomain,
    keys,
    expiresAt: Date.now() + 5 * 60 * 1000,
  };

  return keys;
}

/**
 * Verifies the Cloudflare Access JWT assertion when CF_ACCESS_TEAM_DOMAIN and
 * CF_ACCESS_AUD are configured in the server environment.
 */
export async function verifyCloudflareAccessAssertion(): Promise<{
  ok: boolean;
  reason?: string;
}> {
  const rawTeamDomain = process.env.CF_ACCESS_TEAM_DOMAIN?.trim() ?? "";
  const audience = process.env.CF_ACCESS_AUD?.trim() ?? "";

  if (!rawTeamDomain || !audience) {
    return { ok: true };
  }

  await io();

  const cleanDomain = rawTeamDomain
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .toLowerCase();

  if (!CF_TEAM_DOMAIN_PATTERN.test(cleanDomain)) {
    return {
      ok: false,
      reason: "Invalid CF_ACCESS_TEAM_DOMAIN configuration.",
    };
  }

  const headerStore = await headers();
  const token = headerStore.get("cf-access-jwt-assertion")?.trim();

  if (!token) {
    return {
      ok: false,
      reason: "Missing Cloudflare Access assertion header.",
    };
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return { ok: false, reason: "Malformed Cloudflare Access JWT." };
  }

  try {
    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    const jwtHeader = JSON.parse(
      Buffer.from(decodeBase64Url(encodedHeader)).toString("utf8"),
    ) as { kid?: string; alg?: string };
    const jwtPayload = JSON.parse(
      Buffer.from(decodeBase64Url(encodedPayload)).toString("utf8"),
    ) as { aud?: string[] | string; iss?: string; exp?: number };

    if (jwtHeader.alg !== "RS256" || !jwtHeader.kid) {
      return { ok: false, reason: "Unsupported Cloudflare Access JWT algorithm." };
    }

    const expectedIssuer = `https://${cleanDomain}`;
    if (jwtPayload.iss !== expectedIssuer) {
      return { ok: false, reason: "Cloudflare Access issuer mismatch." };
    }

    const audList = Array.isArray(jwtPayload.aud)
      ? jwtPayload.aud
      : jwtPayload.aud
        ? [jwtPayload.aud]
        : [];
    if (!audList.includes(audience)) {
      return { ok: false, reason: "Cloudflare Access audience mismatch." };
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof jwtPayload.exp !== "number" || jwtPayload.exp <= nowSec) {
      return { ok: false, reason: "Cloudflare Access token expired." };
    }

    const keys = await getCloudflareAccessKeys(cleanDomain);
    const matchingKey = keys.find((key) => key.kid === jwtHeader.kid);
    if (!matchingKey) {
      return { ok: false, reason: "Cloudflare Access signing key not found." };
    }

    const cryptoKey = await crypto.subtle.importKey(
      "jwk",
      matchingKey as JsonWebKey,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );

    const signingInput = new TextEncoder().encode(
      `${encodedHeader}.${encodedPayload}`,
    );
    const signature = decodeBase64Url(encodedSignature);
    const valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      cryptoKey,
      signature,
      signingInput,
    );

    if (!valid) {
      return { ok: false, reason: "Cloudflare Access signature invalid." };
    }

    return { ok: true };
  } catch {
    return { ok: false, reason: "Failed to verify Cloudflare Access token." };
  }
}

export async function createServerSupabaseClient() {
  const { url, anonKey, isConfigured } = getSupabaseEnv();

  if (!isConfigured) {
    return null;
  }

  await io();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Safe no-op when invoked from a Server Component render (proxy refreshes cookies).
        }
      },
    },
  });
}

export async function isCurrentRequestOnCmsHost(): Promise<boolean> {
  const headerStore = await headers();
  const host =
    headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "";
  return isCmsHost(host);
}

export type CmsOwnerAuthResult =
  | {
      authenticated: true;
      user: User;
      supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabaseClient>>>;
    }
  | {
      authenticated: false;
      reason:
        | "invalid_host"
        | "supabase_not_configured"
        | "owner_not_configured"
        | "cloudflare_access_denied"
        | "unauthenticated"
        | "not_owner";
      message: string;
    };

/**
 * Verifies the incoming host is the private CMS subdomain, verifies the active
 * Supabase user via getUser() (server-verified JWT), and checks strict single-owner
 * identity against CMS_OWNER_USER_ID + optional Cloudflare Access.
 */
export async function requireCmsOwner(): Promise<CmsOwnerAuthResult> {
  await io();
  const onCmsHost = await isCurrentRequestOnCmsHost();
  if (!onCmsHost) {
    return {
      authenticated: false,
      reason: "invalid_host",
      message: "CMS is not available on this host.",
    };
  }

  const cfCheck = await verifyCloudflareAccessAssertion();
  if (!cfCheck.ok) {
    return {
      authenticated: false,
      reason: "cloudflare_access_denied",
      message: cfCheck.reason ?? "Cloudflare Access verification failed.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      authenticated: false,
      reason: "supabase_not_configured",
      message:
        "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY) are not configured.",
    };
  }

  const ownerId = getCmsOwnerUserId();
  if (!ownerId) {
    return {
      authenticated: false,
      reason: "owner_not_configured",
      message:
        "CMS_OWNER_USER_ID is not configured on the server environment.",
    };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      authenticated: false,
      reason: "unauthenticated",
      message: "Sign in required to access the CMS.",
    };
  }

  if (user.id !== ownerId) {
    return {
      authenticated: false,
      reason: "not_owner",
      message: "This account is not authorized to manage this site.",
    };
  }

  return {
    authenticated: true,
    user,
    supabase,
  };
}
