import { notFound } from "next/navigation";
import { IndustryPillarPage } from "@/components/templates/IndustryPillarPage";
import { getIndustry } from "@/lib/data";
import { industryPillarMetadata } from "@/lib/seo/page-metadata";

export const metadata = industryPillarMetadata("automotive", "/automotive-marketing");

export default function Page() {
  const industry = getIndustry("automotive");
  if (!industry) notFound();
  return <IndustryPillarPage industry={industry} url="https://frameleads.com/automotive-marketing" />;
}
