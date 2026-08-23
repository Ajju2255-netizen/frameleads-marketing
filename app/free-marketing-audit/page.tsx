// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { FreeMarketingAuditPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Free Marketing Audit | Frameleads",
  description: "Request a free marketing audit: technical SEO, search visibility, paid efficiency and tracking integrity, reviewed by a senior operator.",
  path: "/free-marketing-audit",
});

export default function Page() {
  return <FreeMarketingAuditPage />;
}
