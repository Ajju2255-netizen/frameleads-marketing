import { LocationHubPage } from "@/components/templates/LocationHubPage";
import { locationHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = locationHubMetadata("china");

export default function Page() {
	return <LocationHubPage slug="china" />;
}
