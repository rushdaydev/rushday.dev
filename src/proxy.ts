import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv, isCmsHost } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const isCms = isCmsHost(host);

  // 1. Public domain (rushday.dev / localhost): completely conceal internal /cms routes with 404
  if (!isCms) {
    if (pathname === "/cms" || pathname.startsWith("/cms/")) {
      return NextResponse.rewrite(
        new URL("/__cms_not_found__", request.url),
      );
    }
    return NextResponse.next();
  }

  // 2. Private CMS subdomain (cms.rushday.dev / cms.localhost)
  // If Cloudflare Access enforcement env vars are configured, reject requests missing the edge assertion early
  const cfTeamDomain = process.env.CF_ACCESS_TEAM_DOMAIN?.trim();
  const cfAud = process.env.CF_ACCESS_AUD?.trim();
  if (cfTeamDomain && cfAud && !request.headers.get("cf-access-jwt-assertion")) {
    return new NextResponse("Forbidden", {
      status: 403,
      headers: {
        "X-Robots-Tag": "noindex, nofollow, noarchive",
        "Cache-Control": "private, no-store",
      },
    });
  }

  // Map clean subdomain paths (/ , /login, /projects, /skills, /settings) to internal /cms/* routes
  const targetPath =
    pathname === "/"
      ? "/cms"
      : pathname === "/cms" || pathname.startsWith("/cms/")
        ? pathname
        : `/cms${pathname}`;

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = targetPath;

  let response = NextResponse.rewrite(rewriteUrl);

  // Refresh Supabase SSR auth session cookies on CMS requests
  const { url, anonKey, isConfigured } = getSupabaseEnv();
  if (isConfigured) {
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.rewrite(rewriteUrl);
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    await supabase.auth.getUser();
  }

  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all routes except static assets, image optimizer, and metadata endpoints.
     */
    "/((?!_next/static|_next/image|favicon\\.ico|icon\\.svg|robots\\.txt|sitemap\\.xml|opengraph-image|media/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|mp4|ico)$).*)",
  ],
};
