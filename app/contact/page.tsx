// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { ContactPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Contact Frameleads | Talk to a Growth Operator",
  description: "Start a conversation with the Frameleads team. Tell us your market, channel mix and growth constraint, and we'll come back with a scoped point of view.",
  path: "/contact",
});

export default function Page() {
  return <ContactPage />;
}
