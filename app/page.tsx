// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { Home } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Frameleads | Performance & Organic Growth Agency",
  description: "Frameleads builds compounding acquisition systems \u2014 SEO, AI search visibility, paid performance and CRO \u2014 for brands in India, the UK, UAE and beyond.",
  path: "/",
});

export default function Page() {
  return <Home />;
}
