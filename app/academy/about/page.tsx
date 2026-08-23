// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { AcademyAboutPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "About Frameleads Academy",
  description: "Who Frameleads Academy is for, how the curriculum is built from live engagements, and what you can expect to be able to do afterwards.",
  path: "/academy/about",
});

export default function Page() {
  return <AcademyAboutPage />;
}
