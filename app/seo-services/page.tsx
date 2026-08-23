import { ServiceHubPage } from "@/components/templates/ServiceHubPage";
import { serviceHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = serviceHubMetadata("seo-services");

export default function Page() {
	return <ServiceHubPage serviceId="seo-services" />;
}
