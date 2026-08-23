import { ServiceHubPage } from "@/components/templates/ServiceHubPage";
import { serviceHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = serviceHubMetadata("analytics-and-automations");

export default function Page() {
	return <ServiceHubPage serviceId="analytics-and-automations" />;
}
