import { ServiceHubPage } from "@/components/templates/ServiceHubPage";
import { serviceHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = serviceHubMetadata("email-marketing", "/email-marketing-and-automation-services");

export default function Page() {
	return <ServiceHubPage serviceId="email-marketing" urlPath="/email-marketing-and-automation-services" />;
}
