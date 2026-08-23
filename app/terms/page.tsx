// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { TermsOfServicePage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Terms of Service | Frameleads",
  description: "The terms governing use of the Frameleads website and services, including scope, liability, intellectual property and governing law.",
  path: "/terms",
});

export default function Page() {
  return <TermsOfServicePage />;
}
