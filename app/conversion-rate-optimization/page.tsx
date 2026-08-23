import { ServiceHubPage } from "@/components/templates/ServiceHubPage";
import { serviceHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = serviceHubMetadata("conversion-rate-optimization");

export default function Page() {
	return <ServiceHubPage serviceId="conversion-rate-optimization" />;
}
