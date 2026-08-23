import { notFound } from "next/navigation";
import { AdPlatformHub } from "@/components/templates/AdPlatformHub";
import { getAdPlatform } from "@/lib/data/ad-platforms";
import { adPlatformMetadata } from "@/lib/seo/page-metadata";

export const metadata = adPlatformMetadata("snapchat-ads");

export default function Page() {
	const platform = getAdPlatform("snapchat-ads");
	if (!platform) notFound();
	return <AdPlatformHub platform={platform} url="https://frameleads.com/snapchat-ads" />;
}
