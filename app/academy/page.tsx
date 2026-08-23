// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { AcademyPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Frameleads Academy | Practitioner Marketing Training",
  description: "Frameleads Academy \u2014 operator-led training in performance marketing, SEO and analytics, built from live client work rather than theory.",
  path: "/academy",
});

export default function Page() {
  return <AcademyPage />;
}
