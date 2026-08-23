import { ServiceHubPage } from "@/components/templates/ServiceHubPage";
import { serviceHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = serviceHubMetadata("branding");

export default function Page() {
	return <ServiceHubPage serviceId="branding" />;
}
