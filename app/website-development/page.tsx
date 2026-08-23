import { ServiceHubPage } from "@/components/templates/ServiceHubPage";
import { serviceHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = serviceHubMetadata("website-development");

export default function Page() {
	return <ServiceHubPage serviceId="website-development" />;
}
