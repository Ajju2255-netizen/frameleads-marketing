// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { ReturnPolicyPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Frameleads Academy Refund & Return Policy",
  description: "Refund eligibility, timelines and process for Frameleads Academy purchases.",
  path: "/academy/return-policy",
});

export default function Page() {
  return <ReturnPolicyPage />;
}
