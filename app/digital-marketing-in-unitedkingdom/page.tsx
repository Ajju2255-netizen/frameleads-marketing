import { LocationHubPage } from "@/components/templates/LocationHubPage";
import { locationHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = locationHubMetadata("unitedkingdom");

export default function Page() {
	return <LocationHubPage slug="unitedkingdom" />;
}
