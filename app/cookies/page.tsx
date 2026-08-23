// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { CookiePolicyPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Cookie Policy | Frameleads",
  description: "Which cookies and similar technologies Frameleads uses, what each is for, and how to control them in your browser.",
  path: "/cookies",
});

export default function Page() {
  return <CookiePolicyPage />;
}
