// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { AcademyContactPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Contact Frameleads Academy",
  description: "Questions about enrolment, curriculum or cohort dates? Get in touch with the Frameleads Academy team.",
  path: "/academy/contact",
});

export default function Page() {
  return <AcademyContactPage />;
}
