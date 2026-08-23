import { ServiceHubPage } from "@/components/templates/ServiceHubPage";
import { serviceHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = serviceHubMetadata("social-media-marketing");

export default function Page() {
	return <ServiceHubPage serviceId="social-media-marketing" />;
}
