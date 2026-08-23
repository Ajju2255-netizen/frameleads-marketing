// Server wrapper. The interactive UI lives in ./page-client.tsx ('use client'),
// which cannot export `metadata` — so this file owns the page's title,
// description and self-referencing canonical.
import { ROICalculatorPage } from "./page-client";
import { staticPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = staticPageMetadata({
  title: "Marketing ROI Calculator | Frameleads",
  description: "Model marketing ROI from spend, conversion rate, average order value and margin \u2014 and see the CAC payback implied by your inputs.",
  path: "/tools/roi-calculator",
});

export default function Page() {
  return <ROICalculatorPage />;
}
