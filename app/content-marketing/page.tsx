import { ServiceHubPage } from "@/components/templates/ServiceHubPage";
import { serviceHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = serviceHubMetadata("content-marketing");

export default function Page() {
	return <ServiceHubPage serviceId="content-marketing" />;
}
