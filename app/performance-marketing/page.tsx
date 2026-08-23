import { ServiceHubPage } from "@/components/templates/ServiceHubPage";
import { serviceHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = serviceHubMetadata("performance-marketing");

export default function Page() {
	return <ServiceHubPage serviceId="performance-marketing" />;
}
