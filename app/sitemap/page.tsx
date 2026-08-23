// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { SitemapPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "HTML Sitemap | Frameleads",
  description: "A browsable index of every section on frameleads.com \u2014 services, industries, locations, guides, glossary, comparisons and case studies.",
  path: "/sitemap",
});

export default function Page() {
  return <SitemapPage />;
}
