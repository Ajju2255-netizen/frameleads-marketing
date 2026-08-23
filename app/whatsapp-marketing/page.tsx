import { ServiceHubPage } from "@/components/templates/ServiceHubPage";
import { serviceHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = serviceHubMetadata("whatsapp-marketing");

export default function Page() {
	return <ServiceHubPage serviceId="whatsapp-marketing" />;
}
