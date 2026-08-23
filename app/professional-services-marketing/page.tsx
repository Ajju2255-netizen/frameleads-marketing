import { notFound } from "next/navigation";
import { IndustryPillarPage } from "@/components/templates/IndustryPillarPage";
import { getIndustry } from "@/lib/data";
import { industryPillarMetadata } from "@/lib/seo/page-metadata";

export const metadata = industryPillarMetadata("professional-services", "/professional-services-marketing");

export default function Page() {
  const industry = getIndustry("professional-services");
  if (!industry) notFound();
  return <IndustryPillarPage industry={industry} url="https://frameleads.com/professional-services-marketing" />;
}
