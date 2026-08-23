// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { ThankYouPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Thank You | Frameleads Academy",
  description: "Your Frameleads Academy enrolment is confirmed. Here's what happens next.",
  path: "/academy/thank-you",
});

export default function Page() {
  return <ThankYouPage />;
}
