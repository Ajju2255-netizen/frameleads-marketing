// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { PrivacyPolicyPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Privacy Policy | Frameleads",
  description: "How Frameleads collects, uses, stores and protects personal data, and the rights available to you under applicable data-protection law.",
  path: "/privacy",
});

export default function Page() {
  return <PrivacyPolicyPage />;
}
