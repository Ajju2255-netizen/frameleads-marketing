import { ServiceHubPage } from "@/components/templates/ServiceHubPage";
import { serviceHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = serviceHubMetadata("ppc-management");

export default function Page() {
	return <ServiceHubPage serviceId="ppc-management" />;
}
