import { notFound } from "next/navigation";
import { IndustryPillarPage } from "@/components/templates/IndustryPillarPage";
import { getIndustry } from "@/lib/data";
import { industryPillarMetadata } from "@/lib/seo/page-metadata";

export const metadata = industryPillarMetadata("b2b-saas", "/technology-and-saas");

export default function Page() {
  const industry = getIndustry("b2b-saas");
  if (!industry) notFound();
  return <IndustryPillarPage industry={industry} url="https://frameleads.com/technology-and-saas" />;
}
