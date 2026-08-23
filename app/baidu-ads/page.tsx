import { notFound } from "next/navigation";
import { AdPlatformHub } from "@/components/templates/AdPlatformHub";
import { getAdPlatform } from "@/lib/data/ad-platforms";
import { adPlatformMetadata } from "@/lib/seo/page-metadata";

export const metadata = adPlatformMetadata("baidu-ads");

export default function Page() {
	const platform = getAdPlatform("baidu-ads");
	if (!platform) notFound();
	return <AdPlatformHub platform={platform} url="https://frameleads.com/baidu-ads" />;
}
