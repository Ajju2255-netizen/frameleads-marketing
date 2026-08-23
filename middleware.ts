import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Phase 0 path-hygiene: case-only legacy paths → canonical lower-kebab.
// We handle these in middleware instead of next.config.mjs `redirects()` because
// the latter's matcher is case-insensitive and would loop on the canonical path.
const CASE_LEGACY_PREFIXES: Array<[string, string]> = [
  ["/Meta-ads", "/meta-ads"],
  ["/Social-media-marketing", "/social-media-marketing"],
];

// Host hygiene: wrangler.toml routes BOTH `frameleads.com` and
// `www.frameleads.com` to this Worker as custom domains, and nothing was
// redirecting between them — so both hosts served 200 and Google indexed both.
// GSC (16 months to 2026-08-23) shows the split plainly: `www.frameleads.com/`
// at 132 clicks alongside `frameleads.com/` at 84, and /seo-company-in-bangalore
// duplicated across both hosts. Apex is canonical (it's what SITE_URL and
// metadataBase use), so www is redirected to it.
const CANONICAL_HOST = "frameleads.com";
const WWW_HOST = "www.frameleads.com";

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Host redirect runs first: a www request to a legacy path should take one
  // hop to the canonical host, not two.
  const host = request.headers.get("host")?.toLowerCase();
  if (host === WWW_HOST) {
    const url = request.nextUrl.clone();
    url.host = CANONICAL_HOST;
    url.port = "";
    url.protocol = "https:";
    return NextResponse.redirect(url.toString(), 308);
  }

  for (const [legacy, canonical] of CASE_LEGACY_PREFIXES) {
    if (pathname === legacy || pathname.startsWith(legacy + "/")) {
      const newPath = canonical + pathname.slice(legacy.length);
      const url = request.nextUrl.clone();
      url.pathname = newPath;
      return NextResponse.redirect(url.toString() + (search || ""), 308);
    }
  }
}

// Matcher excludes _next, api, and static assets so this only runs on page navigations.
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.png|favicon.ico|robots.txt|sitemap.xml|llms.txt|llms-full.txt|sitemaps|api).*)",
  ],
};
