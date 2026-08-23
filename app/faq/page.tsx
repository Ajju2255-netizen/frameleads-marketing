// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { FAQPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Frequently Asked Questions | Frameleads",
  description: "How Frameleads engagements work \u2014 scope, pricing, reporting cadence, timelines and what we will and won't claim about results.",
  path: "/faq",
});

export default function Page() {
  return <FAQPage />;
}
