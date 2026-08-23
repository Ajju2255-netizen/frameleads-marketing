import { notFound } from "next/navigation";
import { IndustryPillarPage } from "@/components/templates/IndustryPillarPage";
import { getIndustry } from "@/lib/data";
import { industryPillarMetadata } from "@/lib/seo/page-metadata";

export const metadata = industryPillarMetadata("healthcare", "/healthcare-and-medical");

export default function Page() {
  const industry = getIndustry("healthcare");
  if (!industry) notFound();
  return <IndustryPillarPage industry={industry} url="https://frameleads.com/healthcare-and-medical" />;
}
