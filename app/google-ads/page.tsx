import { ServiceHubPage } from "@/components/templates/ServiceHubPage";
import { serviceHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = serviceHubMetadata("google-ads");

export default function Page() {
	return <ServiceHubPage serviceId="google-ads" />;
}
