import { LocationHubPage } from "@/components/templates/LocationHubPage";
import { locationHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = locationHubMetadata("france");

export default function Page() {
	return <LocationHubPage slug="france" />;
}
