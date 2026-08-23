import { notFound } from "next/navigation";
import { AdPlatformHub } from "@/components/templates/AdPlatformHub";
import { getAdPlatform } from "@/lib/data/ad-platforms";
import { adPlatformMetadata } from "@/lib/seo/page-metadata";

export const metadata = adPlatformMetadata("pinterest-ads");

export default function Page() {
	const platform = getAdPlatform("pinterest-ads");
	if (!platform) notFound();
	return <AdPlatformHub platform={platform} url="https://frameleads.com/pinterest-ads" />;
}
