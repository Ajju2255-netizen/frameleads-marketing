// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { IndustriesHubPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Industries We Work With | Frameleads",
  description: "Marketing playbooks by vertical \u2014 real estate, D2C, B2B SaaS, healthcare, finance, education and more, each with channel mix and CAC benchmarks.",
  path: "/industries",
});

export default function Page() {
  return <IndustriesHubPage />;
}
