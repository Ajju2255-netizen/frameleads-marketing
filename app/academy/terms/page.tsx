// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { AcademyTermsPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Frameleads Academy Terms",
  description: "Enrolment terms for Frameleads Academy \u2014 access, conduct, intellectual property and payment conditions.",
  path: "/academy/terms",
});

export default function Page() {
  return <AcademyTermsPage />;
}
